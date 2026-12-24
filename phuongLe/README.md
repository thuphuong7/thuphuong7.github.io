# Beamdesk · Phương Le

[Rental desk](https://thuphuong7.github.io/phuongLe/?desk=1) · [Development ideas](https://thuphuong7.github.io/phuongLe/ideas.html)

An independent rental operations demo using fictional clients and sample rates. Review Noah Kim’s revised request for two lights instead of four, then check Sofia’s request for twelve tubes against ten in stock. Prices and availability use local rules. A person reviews each quote.

GitHub Pages supports the local workflow. The Cloudflare deployment adds optional live gear extraction in New request. Only use fictional requests. The Worker sends the request text to Workers AI and checks model output against the catalogue. No customer email is sent automatically.

## Deploy on Cloudflare Workers Free

Connect this repository in Workers & Pages. Set the root directory to phuongLe/_worker and the Worker name to phuongle. Build with npm test using Node 24. Deploy with npx wrangler@4 deploy. Wrangler provisions D1 and binds Workers AI. Keep the same database across deployments. No OpenAI key is required. Run tests from the same directory locally with Node 24.

D1 reserves each attempt before inference, capped at 10 per IP and 20 total per Vancouver calendar day. Each visitor identifier uses a daily salt. The app stores no raw IP or request text in D1. Shared networks share a limit. Failed model calls still use a reservation. The local demo remains usable without a model.
