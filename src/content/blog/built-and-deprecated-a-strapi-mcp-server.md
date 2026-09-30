---
title: 'I built a Strapi MCP server. Strapi had shipped one the day before.'
description: 'Eight thousand lines of OAuth, three days of commits, and a deprecation notice. What I got wrong, and the part that was still worth doing.'
date: 2026-09-10
tags: ['MCP', 'Strapi', 'OAuth', 'Lessons']
---

**Update, 30 September 2026:** I resumed maintaining
[strapi-mcp-server](/projects/strapi-mcp-server) and released version 0.2.0.
Strapi's built-in MCP server still uses admin tokens and does not provide the
OAuth flow I need. The post below records why I originally deprecated the
package; its recommendation to use only the built-in server is no longer my
current advice.

At the time, the git history for [strapi-mcp-server](/projects/strapi-mcp-server)
was six commits long. First commit on 29 May 2026, then last on 31 May,
versions 0.1.1 and 0.1.2. Somewhere in there I found out that Strapi 5.47.0
had gone up on npm on
28 May with a native MCP server built into the CMS.

The day before my first commit.

## What I had built

The idea was reasonable. I was copying content between a Strapi admin panel and
a coding agent by hand, which is exactly the sort of thing that should not be
manual. The Model Context Protocol had just landed and there was no way to point
an agent at a Strapi instance and have it work.

So I wrote one. Eight and a half thousand lines of TypeScript across the server
and the admin plugin, and here is the thing I did not expect: almost none of it
was MCP.

The protocol surface was eight tools. List content types, get a schema, list
entries, get an entry, create a draft, update a draft, list media, upload media.
That part took an afternoon. Everything else was authentication.

By the end the plugin was a full OAuth 2.1 authorization server living inside a
CMS plugin:

- Authorization and token endpoints with mandatory PKCE, S256 only
- Protected resource metadata (RFC 9728) and authorization server metadata (RFC 8414)
- Token revocation (RFC 7009) and introspection (RFC 7662)
- Dynamic client registration (RFC 7591), off by default
- Loopback redirect handling per RFC 8252 section 7.3, so any localhost port works
- A JWKS endpoint with its own signing key rotation
- Refresh token rotation with family invalidation
- An append-only audit log with key-pattern redaction
- Redis-backed sessions and rate limiting for horizontal scale

The refresh token handling is the piece I was proudest of. Every rotation writes
a `rotatedTo` pointer, and if a token that has already been rotated shows up
again, that is a replay, so the whole token family gets revoked:

```ts
if (row.revoked || row.rotatedTo) {
  // Reuse detection: nuke the whole family.
  await this.revokeFamily(row.familyId);
  return null;
}
```

I also made a deliberate call to keep the tool surface narrow. No delete. No
publish or unpublish. No user or role management. Writes create drafts and only
drafts, hardcoded at the tool level rather than left as a setting. Given how
confidently a model will produce plausible nonsense, I did not want an agent
able to publish it.

## What Strapi shipped

Strapi 5.47.0 exposes an MCP server at `/mcp` over the same Streamable HTTP
transport. It generates tools from your schema automatically, up to eight per
collection type, and it covers create, read, update, delete, publish, and
unpublish. Authentication is an admin API token in a Bearer header. Plugins can
register their own tools through a `strapi.ai.mcp` service.

Read those two descriptions next to each other and the comparison is not
flattering to me in the way I expected.

Mine has the better authentication story. A static admin token is a bearer
credential with no expiry, no rotation, and no per-session scoping. Every call
in my version ran as a specific authenticated user, tokens were short-lived,
refresh tokens rotated, replay killed the family, and every call was audited.
That is a genuinely stronger model and I still think so.

It did not matter even slightly.

## Why I deprecated it instead of competing

The moment the platform ships the capability, a third-party bridge that exists
to expose the same API stops being a product and becomes a liability. Three
reasons, in order of how much they actually weighed.

**It will drift and I will lose.** My plugin read Strapi internals: content type
schemas, the RBAC permission engine, the upload provider pipeline. A first-party
implementation moves with those internals in the same commit. Mine finds out
when someone opens an issue. Over a year that gap only widens, and the
maintenance is unpaid.

**Fragmentation is a real cost to other people.** Two competing MCP endpoints
for the same CMS means every tutorial, every agent config, and every support
thread has to disambiguate. If mine is not clearly better, and after 5.47.0 it
was not clearly better on the axis most people care about, then its existence is
a tax on everyone else.

**The differentiator was real and I could not service it.** This is the part I
got wrong the first time I wrote this page, so let me be precise. Strapi
authenticates with an admin API token in a Bearer header: static, no expiry, no
rotation, no per-session scoping. Mine ran every call as a specific
authenticated user, with short-lived tokens, refresh rotation, family
invalidation on reuse, an audit trail, and writes hardcoded to drafts. For a
team letting an agent near production content those are not the same product,
and pretending the gap was cosmetic would be false modesty.

It still does not change the decision, for a narrower reason. The people who
most want that security posture are the least likely to install a
solo-maintained package with no support commitment. And the moat was one
roadmap item deep: token scoping and expiry are an obvious thing for Strapi to
add, and when they do it lands in the platform. A differentiator I cannot
staff is not a differentiator, it is a liability with better marketing.

So I marked it deprecated and pointed at the official one. The npm package stays
up because breaking anyone's install is worse than a stale package, and the
write-up stays online because the design is still worth reading.

## Could the auth model be added back as a plugin

This was the first thing I checked, and the answer is no.

Strapi's MCP server is extensible. A plugin calls
`strapi.ai.mcp.registerTool()` during `register()` or `bootstrap()` and adds
tools with their own Zod schemas, handlers, and permission gating. What a
plugin cannot do is touch authentication. Auth is core, plugins only register
tools, and there is no seam for wrapping a different token model around the
native server.

There is a partial consolation. Tools register admin permissions through
`actionProvider.registerMany()`, and those show up on the Plugins tab of an
admin token, so you get per-token, per-tool access control. That is real
granularity. It is still a static token with no expiry and no per-session
identity, which is the part I actually cared about.

Which leaves exactly one path for that work to survive: propose it upstream.
Token scoping and expiry on Strapi's MCP is a legitimate gap, I have a working
reference implementation and 191 tests, and that is a better RFC than most.
Whether I do it is a different question from whether the package should have
been deprecated.

## What I actually learned

**Check the roadmap before you build into the gap.** This is the cheap lesson
and the one that stings. MCP support was not a secret plan. It was discussed in
the community, and a 20 minute look at the changelog or the Discord before I
started would have told me it was coming. I did not look, because the gap was
obviously real and I wanted to build. Obviously real gaps in a healthy platform
are the ones most likely to be closed by the platform.

**The protocol was never the hard part.** I went in thinking I was building an
MCP integration. I spent 90 percent of the time building an authorization
server. If you are planning something similar, budget accordingly: the tool
definitions are the easy afternoon, and everything about identity, scope,
rotation, and audit is the actual project.

**Writing an OAuth 2.1 server from the RFCs is worth doing once.** Not because
you should, in general you should not, but because reading RFC 7591 and RFC 8252
closely enough to implement them teaches you what all the libraries have been
doing for you. Refresh token family invalidation is a concept I now understand
in my hands rather than from a diagram. That transfers to everything I build
after this, and it is the reason I do not think the three days were wasted.

**The unresolved question is more interesting than either implementation.** What
permissions should an autonomous agent actually get? Strapi's answer is
"whatever that admin token has", which is simple and gives the agent delete and
publish. My answer was "a scoped subset of one user's RBAC, drafts only, nothing
destructive", which is more conservative and more annoying to use. Neither of us
is obviously right. That question is going to matter a lot more over the next
few years than any particular MCP server does, and building the thing is what
made me think about it properly.

**Deprecate immediately and say why.** The temptation is to leave it up, quietly
unmaintained, because deleting it feels like admitting the time was wasted. That
serves nobody. A clear deprecation notice with a pointer to the replacement is
more useful to the next person than a package that looks alive and is not.

## Would I build it again

Knowing what shipped on 28 May, no. Not knowing, probably yes, and I would make
the same mistake because the reasoning that led me there was sound right up
until the part where I did not check.

The honest summary is that I built a better-secured version of something that
was already on its way to being free, and the correct response to that is not to
defend it. It is to write down what the exercise taught you and go find a
problem the platform is not already solving.
