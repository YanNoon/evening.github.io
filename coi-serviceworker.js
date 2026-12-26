/* Enables cross-origin isolation on static hosts such as GitHub Pages and
 * keeps large runtime assets in Cache Storage for very fast repeat loads. */
const CACHE_NAME = "ziwu-runtime-v1";

function withIsolationHeaders(response) {
	if (!response || response.status === 0) return response;
	const headers = new Headers(response.headers);
	headers.set("Cross-Origin-Opener-Policy", "same-origin");
	headers.set("Cross-Origin-Embedder-Policy", "require-corp");
	headers.set("Cross-Origin-Resource-Policy", "cross-origin");
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

function isCacheableAsset(url) {
	const path = new URL(url).pathname;
	return /\/index\.(pck|wasm|js)$/.test(path)
		|| /\/index\.[^/]+\.(js|png)$/.test(path);
}

async function openRuntimeCache() {
	try {
		if (typeof caches === "undefined") return null;
		return await caches.open(CACHE_NAME);
	} catch (error) {
		return null;
	}
}

async function fetchWithIsolation(request, cache) {
	const response = await fetch(request);
	const isolated = withIsolationHeaders(response);
	if (cache && response.status === 200 && isCacheableAsset(request.url)) {
		try {
			await cache.put(request, isolated.clone());
		} catch (error) {}
	}
	return isolated;
}

self.addEventListener("install", () => {
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			try {
				if (typeof caches !== "undefined") {
					const keys = await caches.keys();
					await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
				}
			} catch (error) {}
			await self.clients.claim();
		})()
	);
});

self.addEventListener("fetch", (event) => {
	const request = event.request;
	if (request.method !== "GET") return;
	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;
	if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

	event.respondWith((async () => {
		const cache = await openRuntimeCache();
		let cached = null;
		if (cache && isCacheableAsset(request.url)) {
			try { cached = await cache.match(request); } catch (error) {}
		}
		const network = fetchWithIsolation(request, cache).catch((error) => {
			if (cached) return cached;
			throw error;
		});
		if (cached) {
			event.waitUntil(network.catch(() => undefined));
			return cached;
		}
		return network;
	})());
});
