// \0rolldown/runtime.js
var Z = Object.defineProperty, e = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) Z(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || Z(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
};
function $(e, t) {
	let { x: n, y: r } = e, i = e.tile, a = i.x, o = i.y, s = i.z;
	n < 0 && (n += t, --a), n >= t && (n -= t, a += 1), r < 0 && (r += t, --o), r >= t && (r -= t, o += 1);
	let c = 2 ** s - 1;
	return a = Math.max(0, Math.min(c, a)), o = Math.max(0, Math.min(c, o)), {
		tile: {
			z: s,
			x: a,
			y: o
		},
		x: n,
		y: r
	};
}
function i(e, t) {
	var n, r;
	if (!((n = e.latitude) >= -85.0511 && n <= 85.0511)) throw Error(`Invalid latitude: ${e.latitude}. Must be between -85.0511 and 85.0511`);
	if (!((r = e.longitude) >= -180 && r <= 180)) throw Error(`Invalid longitude: ${e.longitude}. Must be between -180 and 180`);
	if (!(Number.isInteger(t) && t >= 0 && t <= 15)) throw Error(`Invalid zoom level: ${t}. Must be between 0 and 15`);
	let i = e.latitude * Math.PI / 180, a = 2 ** t, o = (e.longitude + 180) / 360 * a, s = (1 - Math.log(Math.tan(i) + 1 / Math.cos(i)) / Math.PI) / 2 * a, c = Math.floor(o), l = Math.floor(s), u = a - 1;
	return c = Math.max(0, Math.min(u, c)), l = Math.max(0, Math.min(u, l)), {
		x: c,
		y: l,
		xFloat: o,
		yFloat: s,
		z: t
	};
}
function a(e, t) {
	let n = i(e, t);
	return {
		x: n.x,
		y: n.y,
		z: n.z
	};
}
function o(e, t, n) {
	let r = i(e, t), a = Math.floor((r.xFloat - r.x) * n), o = Math.floor((r.yFloat - r.y) * n);
	return {
		tile: {
			z: t,
			x: r.x,
			y: r.y
		},
		x: Math.max(0, Math.min(n - 1, a)),
		y: Math.max(0, Math.min(n - 1, o))
	};
}
// src/calculator/ElevationCalculator.ts
var s = class {
	constructor(e, t = 256) {
		this.tileManager = e, this.tileSize = t;
	}
	async getElevation(e, t, n = !0) {
		try {
			if (n) return await this.getInterpolatedElevationInternal(e, t);
			{
				let n = o(e, t, this.tileSize);
				return await this.getElevationFromPixel(n);
			}
		} catch (e) {
			throw e instanceof Error ? Error(`Failed to get elevation: ${e.message}`, { cause: e }) : Error("Failed to get elevation: Unknown error", { cause: e });
		}
	}
	async getInterpolatedElevationInternal(e, t) {
		let n = o(e, t, this.tileSize), r = {
			tile: n.tile,
			x: n.x,
			y: n.y
		}, i = Math.floor(r.x), a = Math.floor(r.y), s = i + 1, c = a + 1, l = r.x - i, u = r.y - a, d = await this.getElevationFromPixel($({
			tile: r.tile,
			x: i,
			y: a
		}, this.tileSize)), f = await this.getElevationFromPixel($({
			tile: r.tile,
			x: s,
			y: a
		}, this.tileSize)), p = await this.getElevationFromPixel($({
			tile: r.tile,
			x: i,
			y: c
		}, this.tileSize)), m = await this.getElevationFromPixel($({
			tile: r.tile,
			x: s,
			y: c
		}, this.tileSize)), h = d * (1 - l) + f * l, g = p * (1 - l) + m * l;
		return h * (1 - u) + g * u;
	}
	async getElevationFromPixel(e) {
		let t = this.tileManager.getTileDirect(e.tile);
		return (t ||= await this.tileManager.getTile(e.tile)).getElevation(e);
	}
};
// src/types.ts
function c(e) {
	return {
		...e,
		elevation: e.elevation ?? 0
	};
}
// src/utils/Logger.ts
var l, u, d, f, p, m, h = e((() => {
	l = class {
		static {
			this.ERROR = 0;
		}
		static {
			this.WARN = 1;
		}
		static {
			this.INFO = 2;
		}
		static {
			this.DEBUG = 3;
		}
		static {
			this.TRACE = 4;
		}
	}, u = {
		error: l.ERROR,
		warn: l.WARN,
		info: l.INFO,
		debug: l.DEBUG,
		trace: l.TRACE
	}, d = {
		0: "ERROR",
		1: "WARN",
		2: "INFO",
		3: "DEBUG",
		4: "TRACE"
	}, f = {
		0: console.error,
		1: console.error,
		2: console.log,
		3: console.log,
		4: console.log
	}, p = class {
		constructor(e) {
			this.namespace = e, this.level = u.warn;
		}
		shouldLog(e) {
			return e <= this.level;
		}
		doLog(e, t, ...n) {
			let r = `[${this.namespace}:${d[e]}]`;
			typeof t == "string" ? f[e](`${r} ${t}`, ...n) : f[e](r, t, ...n);
		}
		log(e, t, ...n) {
			this.shouldLog(e) && this.doLog(e, t, ...n);
		}
		trace(e, ...t) {}
		debug(e, ...t) {}
		info(e, ...t) {}
		warn(e, ...t) {
			this.log(l.WARN, e, ...t);
		}
		error(e, ...t) {
			this.log(l.ERROR, e, ...t);
		}
		getTimeLabel(e, t) {
			return `[${this.namespace}:${d[e]}] ${t}`;
		}
		doTime(e, t) {
			console.time(this.getTimeLabel(e, t));
		}
		doTimeEnd(e, t) {
			console.timeEnd(this.getTimeLabel(e, t));
		}
		timeLevel(e, t) {}
		timeEndLevel(e, t) {}
		time(e) {
			this.doTime(l.INFO, e);
		}
		timeEnd(e) {
			this.doTimeEnd(l.INFO, e);
		}
		logDir(e, t, n, r) {
			this.doLog(e, "DIR %s", t), console.dir(n, r);
		}
		dirLevel(e, t, n, r) {}
		dir(e, t, n) {
			this.logDir(l.INFO, e, t, n);
		}
		clear() {
			console.clear();
		}
	}, m = (e) => new p(e);
})), 
// src/utils/index.ts
g = e((() => {
	h();
}));
// src/utils/Constants.ts
g();
var _ = {
	SEMI_MAJOR_AXIS: 6378137,
	MEAN_RADIUS: 6371e3,
	FIRST_ECCENTRICITY_SQUARED: .00669437999014
}, v = {
	DEG_TO_RAD: Math.PI / 180,
	RAD_TO_DEG: 180 / Math.PI
}, y = { MIN_SMOOTHING_POINTS: 3 }, 
// src/utils/Distance.ts
b = class e {
	static haversine(e, t) {
		let n = e.latitude * v.DEG_TO_RAD, r = t.latitude * v.DEG_TO_RAD, i = (t.latitude - e.latitude) * v.DEG_TO_RAD, a = (t.longitude - e.longitude) * v.DEG_TO_RAD, o = Math.sin(i / 2) * Math.sin(i / 2) + Math.cos(n) * Math.cos(r) * Math.sin(a / 2) * Math.sin(a / 2), s = 2 * Math.atan2(Math.sqrt(o), Math.sqrt(1 - o));
		return _.MEAN_RADIUS * s;
	}
	static euclidean3D(e, t) {
		let n = e.x - t.x, r = e.y - t.y, i = e.z - t.z;
		return Math.sqrt(n * n + r * r + i * i);
	}
	static pointToSegment3D(t, n, r) {
		let i = r.subtract(n), a = t.subtract(n), o = i.dot(i);
		if (o === 0) return e.euclidean3D(t, n);
		let s = Math.max(0, Math.min(1, a.dot(i) / o)), c = n.add(i.multiply(s));
		return e.euclidean3D(t, c);
	}
	static cumulativeDistances(t) {
		let n = [0];
		for (let r = 1; r < t.length; r++) {
			let i = e.haversine(t[r - 1], t[r]);
			n.push(n[r - 1] + i);
		}
		return n;
	}
	static totalPathDistance(t) {
		if (t.length < 2) return 0;
		let n = 0;
		for (let r = 1; r < t.length; r++) n += e.haversine(t[r - 1], t[r]);
		return n;
	}
}, 
// src/utils/Vector3D.ts
x = class e {
	constructor(e, t, n) {
		this.x = e, this.y = t, this.z = n;
	}
	distanceTo(e) {
		let t = this.x - e.x, n = this.y - e.y, r = this.z - e.z;
		return Math.hypot(t, n, r);
	}
	subtract(t) {
		return new e(this.x - t.x, this.y - t.y, this.z - t.z);
	}
	add(t) {
		return new e(this.x + t.x, this.y + t.y, this.z + t.z);
	}
	multiply(t) {
		return new e(this.x * t, this.y * t, this.z * t);
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z;
	}
	cross(t) {
		return new e(this.y * t.z - this.z * t.y, this.z * t.x - this.x * t.z, this.x * t.y - this.y * t.x);
	}
	magnitude() {
		return Math.hypot(this.x, this.y, this.z);
	}
	normalize() {
		let t = this.magnitude();
		return t === 0 ? new e(0, 0, 0) : this.multiply(1 / t);
	}
	distanceToSegment(e, t) {
		let n = t.subtract(e), r = n.magnitude();
		if (r === 0) return this.distanceTo(e);
		let i = this.subtract(e).dot(n) / (r * r), a = Math.max(0, Math.min(1, i)), o = e.add(n.multiply(a));
		return this.distanceTo(o);
	}
}, 
// src/utils/EcefConverter.ts
S = class {
	static toEcef(e, t = 3) {
		let n = e.latitude * Math.PI / 180, r = e.longitude * Math.PI / 180, i = t * (e.elevation || 0), a = Math.sin(n), o = _.SEMI_MAJOR_AXIS / Math.sqrt(1 - _.FIRST_ECCENTRICITY_SQUARED * a * a), s = Math.cos(n), c = Math.cos(r), l = Math.sin(r);
		return new x((o + i) * s * c, (o + i) * s * l, (o * (1 - _.FIRST_ECCENTRICITY_SQUARED) + i) * a);
	}
	static convertBatch(e, t = 3) {
		return e.map((e) => this.toEcef(e, t));
	}
};
// src/utils/DouglasPeucker.ts
h();
var C = m("utils/DouglasPeucker"), w = class {
	static simplify(e, t, n = 3) {
		if (C.info("simplify %s", e.length), e.length <= 2) return C.warn("too small"), [...e];
		C.timeLevel(l.INFO, "simplify");
		let r = e.length - 1, i = [];
		i.push(e[0]);
		let a = this.simplifyRecursive(e, 0, r, t, n);
		return i.push(...a), i.push(e[r]), C.timeEndLevel(l.INFO, "simplify"), C.debug("simplified -> %s", i.length), i;
	}
	static simplifyRecursive(e, t, n, r, i) {
		let a = 0, o = -1, s = [], c = S.toEcef(e[t], i), l = S.toEcef(e[n], i);
		for (let r = t + 1; r < n; r++) {
			let t = S.toEcef(e[r], i).distanceToSegment(c, l);
			t > a && (a = t, o = r);
		}
		if (a > r && o !== -1) {
			if (o - t > 1) {
				let n = this.simplifyRecursive(e, t, o, r, i);
				s.push(...n);
			}
			if (s.push(e[o]), n - o > 1) {
				let t = this.simplifyRecursive(e, o, n, r, i);
				s.push(...t);
			}
		}
		return s;
	}
};
// src/utils/ElevationSmoother.ts
h();
var T = m("utils/ElevationSmoother"), E = class e {
	static smooth(t, n = 50) {
		if (T.debug("smooth %s", t.length), t.length < y.MIN_SMOOTHING_POINTS) return T.debug("too small"), t;
		if (n <= 0) throw Error(`Invalid window size: ${n}. Must be positive`);
		T.timeLevel(l.INFO, "smooth");
		let r = b.cumulativeDistances(t), i = e.smoothProfile(r, t.map((e) => e.elevation), n), a = t.map((e, t) => ({
			...e,
			elevation: i[t]
		}));
		return T.timeEndLevel(l.INFO, "smooth"), a;
	}
	static smoothProfile(e, t, n) {
		if (e.length !== t.length) throw Error(`distances (${e.length}) and elevations (${t.length}) must have the same length`);
		let r = t.length;
		if (r < y.MIN_SMOOTHING_POINTS || !(n > 0)) return Array.from(t);
		let i = Array(r), a = 0, o = 0;
		for (let s = 0; s < r; s++) {
			let c = e[s];
			for (; c - e[a] > n;) a++;
			for (o < s && (o = s); o < r - 1 && e[o + 1] - c <= n;) o++;
			let l = 0, u = 0;
			for (let r = a; r <= o; r++) {
				let i = 1 - Math.abs(e[r] - c) / n;
				l += i, u += t[r] * i;
			}
			i[s] = u / l;
		}
		return i;
	}
}, 
// src/calculator/Reactive.ts
D = class e {
	static async wrap(e) {
		try {
			return await e, { ok: !0 };
		} catch (e) {
			return {
				ok: !1,
				error: e
			};
		}
	}
	static async getFirst(e) {
		let { idx: t, res: n } = await Promise.race(e.map((e, t) => e.then((e) => ({
			idx: t,
			res: e
		}))));
		if (e.splice(t, 1), !n.ok) throw n.error;
	}
	static async forEach(t, n, r = 1) {
		let i = [];
		for (let a of t) i.push(e.wrap(n(a))), i.length >= r && await e.getFirst(i);
		for (; i.length > 0;) await e.getFirst(i);
	}
}, 
// src/calculator/BatchCalculator.ts
O = m("calculator/BatchCalculator"), k = class {
	constructor(e) {
		this.elevationCalculator = e;
	}
	async setElevations(e, t, n) {
		O.debug("setElevations");
		let r = {}, i = /* @__PURE__ */ new Map();
		O.timeLevel(l.DEBUG, "points-per-tile");
		let o = (e) => `${e.z}/${e.x}/${e.y}`;
		for (let n of e) {
			let e = a(n, t), s = o(e), c = r[s];
			c || (c = [], r[s] = c, i.set(s, e)), c.push(n);
		}
		let s = Array.from(i.values());
		O.timeEndLevel(l.DEBUG, "points-per-tile"), O.timeLevel(l.DEBUG, "get-elevations"), await D.forEach(s, async (e) => {
			let i = o(e);
			O.timeLevel(l.DEBUG, "get-elevations-" + i);
			let a = r[i];
			for (let e of a) e.elevation = await this.elevationCalculator.getElevation(e, t, n);
			O.timeEndLevel(l.DEBUG, "get-elevations-" + i);
		}, 10), O.timeEndLevel(l.DEBUG, "get-elevations");
	}
	async getElevationsAlong(e, t, n, r, i, a, o) {
		let s = "path-elevations";
		if (O.timeLevel(l.INFO, s), O.info("Path processing started - waypoints: %d, step: %dm, zoom: %d, interpolation: %s", e.length, n, t, i), e.length < 2) throw O.error("Path validation failed - insufficient waypoints: %d", e.length), Error("Path must contain at least 2 coordinates");
		if (n <= 1) throw O.error("Path validation failed - step too small: %dm", n), Error(`Step is too small: ${n} meters`);
		let c = Array.from(this.generateCoordinatesAlong(e, n, r));
		if (O.debug("Generated %d coordinates along path", c.length), O.debug("Fetching elevations for generated coordinates"), await this.setElevations(c, t, i), O.debug("Combined coordinates with elevations - points: %d", c.length), a?.enabled === !0 && c.length >= 3) {
			let e = a.windowSize ?? 50, t = c.length;
			O.debug("Applying elevation smoothing - windowSize: %dm", e);
			let n = "smoothing";
			O.timeLevel(l.DEBUG, n), c = E.smooth(c, e), O.timeEndLevel(l.DEBUG, n), O.debug("Smoothing completed - points: %d → %d", t, c.length);
		} else a?.enabled === !0 && O.debug("Smoothing skipped - insufficient points: %d (minimum: 3)", c.length);
		if (o?.enabled === !0 && c.length > 2) {
			let t = o?.tolerance ?? 10, n = o?.zExaggeration ?? 3, r = c.length;
			O.debug("Applying Douglas-Peucker filtering - tolerance: %d, zExaggeration: %d", t, n);
			let i = "filtering";
			O.timeLevel(l.DEBUG, i);
			let u = w.simplify(c, t, n);
			return O.timeEndLevel(l.DEBUG, i), O.debug("Filtering completed - points: %d → %d (%f % reduction)", r, u.length, ((r - u.length) / r * 100).toFixed(1)), O.timeEndLevel(l.INFO, s), O.info("Path processing completed - waypoints: %d, final points: %d, smoothed: %s, filtered: %s", e.length, u.length, a?.enabled, o?.enabled), u;
		}
		return o?.enabled === !0 && O.debug("Filtering skipped - insufficient points: %d (minimum: 3)", c.length), O.timeEndLevel(l.INFO, s), O.info("Path processing completed - waypoints: %d, final points: %d, smoothed: %s, filtered: %s", e.length, c.length, a?.enabled, o?.enabled), c;
	}
	*generateCoordinatesAlong(e, t, n) {
		if (e.length === 0) {
			O.debug("Path generation skipped - insufficient waypoints: %d", e.length);
			return;
		}
		O.debug("Generating coordinates - waypoints: %d, step: %dm", e.length, t);
		let r = "coordinate-generation";
		O.timeLevel(l.DEBUG, r), yield c(e[0]);
		let i = 1, a = 0;
		for (let r = 0; r < e.length - 1; r++) {
			let o = b.haversine(e[r], e[r + 1]);
			if (o < n) {
				a++, O.debug("Segment %d skipped - distance too short: %.2fm (minimum: %.2fm)", r + 1, o, n);
				continue;
			}
			let s = !0;
			for (let n of this.generateCoordinatesBetween(e[r], e[r + 1], t)) s ? s = !1 : (yield n, i++);
		}
		O.timeEndLevel(l.DEBUG, r), a > 0 ? O.debug("Path generation completed - generated: %d points, skipped segments: %d", i, a) : O.debug("Path generation completed - generated: %d points", i);
	}
	*generateCoordinatesBetween(e, t, n) {
		let r = b.haversine(e, t);
		if (yield c(e), r <= n) {
			yield c(t);
			return;
		}
		let i = Math.floor(r / n), a = t.latitude - e.latitude, o = t.longitude - e.longitude;
		for (let t = 1; t <= i; t++) {
			let i = t * n / r;
			yield {
				latitude: e.latitude + a * i,
				longitude: e.longitude + o * i,
				elevation: 0
			};
		}
		yield c(t);
	}
}, 
// src/tile/cache/ReentrantLock.ts
A, j, M = e((() => {
	g(), A = m("tile/cache/ReentrantLock"), j = class {
		constructor(e) {
			this.locks = /* @__PURE__ */ new Map(), this.loadingCount = 0, this.waitQueue = [], this.maxConcurrent = e;
		}
		async acquire(e, t) {
			if (A.debug("%s: Lock acquire requested (active: %d/%d, queued: %d)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length), this.locks.has(e)) return A.debug("%s: Lock deduplication - already loading, returning existing promise", e), this.locks.get(e);
			if (await this.acquireLoadingSlot(e), this.locks.has(e)) return A.debug("%s: Lock race condition - already loading after slot acquired, releasing slot", e), this.releaseLoadingSlot(e), this.locks.get(e);
			A.debug("%s: Lock creating new promise", e);
			let n = (async () => {
				try {
					A.debug("%s: Promise executing function", e);
					let n = await t();
					return A.debug("%s: Promise resolved successfully", e), n;
				} catch (t) {
					throw A.error("%s: Promise rejected - %o", e, t), t;
				} finally {
					A.debug("%s: Promise cleanup - removing lock and releasing slot", e), this.locks.delete(e), this.releaseLoadingSlot(e);
				}
			})();
			return this.locks.set(e, n), A.debug("%s: Lock registered promise (total locks: %d)", e, this.locks.size), n;
		}
		async acquireLoadingSlot(e) {
			if (this.loadingCount < this.maxConcurrent) this.loadingCount++, A.debug("%s: Semaphore acquired slot immediately (%d/%d active, %d queued)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length);
			else return A.debug("%s: Semaphore waiting for slot (%d/%d active, %d queued)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length), A.timeLevel(l.DEBUG, e), new Promise((t) => {
				this.waitQueue.push(() => {
					A.timeEndLevel(l.DEBUG, e), this.loadingCount++, A.debug("%s: Semaphore acquired slot after waiting (%d/%d active, %d queued)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length), t();
				});
			});
		}
		releaseLoadingSlot(e) {
			if (this.waitQueue.length > 0) {
				A.debug("%s: Semaphore: releasing slot to waiting request (%d/%d active, %d queued)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length);
				let t = this.waitQueue.shift();
				t && t();
			} else this.loadingCount--, A.debug("%s: Semaphore: released slot (%d/%d active, %d queued)", e, this.loadingCount, this.maxConcurrent, this.waitQueue.length);
		}
	};
})), 
// src/tile/cache/Cache.ts
N, P, F = e((() => {
	g(), M(), N = m("tile/cache/Cache"), P = class {
		constructor(e, t, n, r) {
			if (this.head = null, this.tail = null, e <= 0) throw Error("Cache size must be greater than 0");
			this.maxSize = e, this.keyMapper = t, this.valueBuilder = n, this.cleanupFn = r, this.cache = /* @__PURE__ */ new Map(), this.lruOrder = /* @__PURE__ */ new Map(), this.lock = new j(e);
		}
		getDirect(e) {
			let t = this.keyMapper(e), n = this.cache.get(t);
			if (n) return this.moveToFront(t), n;
		}
		async get(e) {
			let t = this.keyMapper(e), n = this.cache.get(t);
			return n ? (this.moveToFront(t), n) : (N.debug("%s miss", t), this.lock.acquire(t, async () => {
				let n = this.cache.get(t);
				if (n) return N.debug("%s Missed at first but now OK", t), this.moveToFront(t), n;
				N.info("%s loading", t), N.timeLevel(l.INFO, t);
				let r = await this.valueBuilder(e);
				return N.info("%s loaded", t), N.timeEndLevel(l.INFO, t), this.set(t, r), r;
			}));
		}
		clear() {
			if (N.debug("clear"), this.cleanupFn) for (let e of this.cache.values()) this.cleanupFn(e);
			this.cache.clear(), this.lruOrder.clear(), this.head = null, this.tail = null;
		}
		has(e) {
			let t = this.keyMapper(e);
			return this.cache.has(t);
		}
		getKeys() {
			return Array.from(this.cache.keys());
		}
		getLRUKeys(e = 10) {
			let t = [], n = this.tail;
			for (; n && t.length < e;) t.push(n), n = this.lruOrder.get(n)?.prev || null;
			return t;
		}
		set(e, t) {
			this.cache.size >= this.maxSize && this.evictLeastRecentlyUsed(), this.cache.set(e, t), this.addToFront(e);
		}
		delete(e) {
			if (N.debug("%s delete", e), !this.cache.has(e)) return !1;
			let t = this.cache.get(e);
			return this.cache.delete(e), this.removeFromLRU(e), t && this.cleanupFn && this.cleanupFn(t), !0;
		}
		evictLeastRecentlyUsed() {
			if (!this.tail) return;
			let e = this.tail;
			this.delete(e);
		}
		addToFront(e) {
			let t = {
				prev: null,
				next: this.head
			};
			if (this.lruOrder.set(e, t), this.head) {
				let t = this.lruOrder.get(this.head);
				t.prev = e;
			} else this.tail = e;
			this.head = e;
		}
		moveToFront(e) {
			this.head !== e && (this.removeFromLRU(e), this.addToFront(e));
		}
		removeFromLRU(e) {
			let t = this.lruOrder.get(e);
			if (t) {
				if (t.prev) {
					let e = this.lruOrder.get(t.prev);
					e.next = t.next;
				} else this.head = t.next;
				if (t.next) {
					let e = this.lruOrder.get(t.next);
					e.prev = t.prev;
				} else this.tail = t.prev;
				this.lruOrder.delete(e);
			}
		}
	};
})), 
// src/tile/cache/index.ts
I = e((() => {
	F();
})), 
// src/tile/fetcher/TileLoader.ts
L, R, z = e((() => {
	g(), L = m("tile/fetcher/TileLoader"), R = class {
		constructor(e, t) {
			this.tileUrlTemplate = e, this.tileFetcher = t;
		}
		async loadTile(e) {
			let t = `${e.z}/${e.x}/${e.y}`, n = this.getTileUrl(e), r = `fetch-${t}`;
			L.timeLevel(l.DEBUG, r);
			try {
				let e = await this.tileFetcher.fetchTile(n);
				return L.timeEndLevel(l.DEBUG, r), e;
			} catch (e) {
				throw L.timeEndLevel(l.DEBUG, r), e instanceof Error ? Error(`Failed to fetch tile from ${n}: ${e.message}`, { cause: e }) : Error(`Failed to fetch tile from ${n}: Unknown error`, { cause: e });
			}
		}
		getTileUrl(e) {
			let t = `fetch-${e.z}/${e.x}/${e.y}`;
			return L.timeLevel(l.DEBUG, t), this.tileUrlTemplate.replace("{z}", e.z.toString()).replace("{x}", e.x.toString()).replace("{y}", e.y.toString());
		}
	};
})), 
// src/tile/fetcher/CanvasPool.ts
B, V, H = e((() => {
	g(), B = m("tile/fetcher/CanvasPool"), V = class {
		constructor(e) {
			this.available = [], this.idleSize = 5, this.idleTimeout = 3e4, this.idleTimer = null, this.totalCreated = 0, this.totalAcquired = 0, this.totalReleased = 0, this.builder = e;
		}
		acquire() {
			this.totalAcquired++;
			let e = this.available.pop();
			return e ? B.debug("Canvas acquired from pool (pool size: %d → %d, total acquired: %d)", this.available.length + 1, this.available.length, this.totalAcquired) : (e = this.builder(), this.totalCreated++, B.debug("Canvas created - new canvas (total created: %d, pool size: %d)", this.totalCreated, this.available.length)), this._resetIdleTimer(), e;
		}
		release(e) {
			e ? (this.totalReleased++, this.available.push(e), B.debug("Canvas released to pool (pool size: %d → %d, total released: %d)", this.available.length - 1, this.available.length, this.totalReleased), this._resetIdleTimer()) : B.warn("Canvas release attempted with null/undefined canvas");
		}
		_resetIdleTimer() {
			this.idleTimer ? (clearTimeout(this.idleTimer), B.debug("Idle timer reset - previous timer cleared")) : B.debug("Idle timer started - %d ms until auto-trim", this.idleTimeout), this.idleTimer = setTimeout(() => this._trim(), this.idleTimeout);
		}
		_trim() {
			let e = this.available.length, t = 0;
			if (e > this.idleSize) {
				for (B.debug("Auto-trim triggered - pool size %d exceeds idle limit %d", e, this.idleSize); this.available.length > this.idleSize;) this.available.pop(), t++;
				B.info("Canvas pool trimmed - removed %d canvases (pool size: %d → %d)", t, e, this.available.length);
			} else B.debug("Auto-trim skipped - pool size %d within idle limit %d", e, this.idleSize);
			this.idleTimer = null;
		}
	};
})), 
// src/tile/fetcher/index.ts
U = e((() => {
	H(), z();
})), 
// src/tile/fetcher/browser/BrowserTile.ts
W, G = e((() => {
	X(), W = class extends Y {
		constructor(e, t) {
			super(e.width, e.height), this.data = e, this.bitmap = t;
		}
		close() {
			this.bitmap.close();
		}
		getRGBFromImageData(e) {
			return {
				red: this.data.data[e],
				green: this.data.data[e + 1],
				blue: this.data.data[e + 2]
			};
		}
	};
})), 
// src/tile/fetcher/browser/BrowserTileFetcher.ts
K = /* @__PURE__ */ t({ BrowserTileFetcher: () => q }), q, ee = e((() => {
	U(), G(), q = class {
		constructor() {
			this.canvasPool = new V(() => document.createElement("canvas"));
		}
		async fetchTile(e) {
			let t = await fetch(e);
			if (!t.ok) throw Error(`HTTP ${t.status}: ${t.statusText}`);
			let n = await t.blob(), r = await createImageBitmap(n), i = this.canvasPool.acquire();
			try {
				i.width = r.width, i.height = r.height;
				let e = i.getContext("2d", { willReadFrequently: !0 });
				if (!e) throw Error("Failed to get 2D canvas context");
				e.drawImage(r, 0, 0);
				let t = e.getImageData(0, 0, r.width, r.height);
				return new W(t, r);
			} finally {
				this.canvasPool.release(i);
			}
		}
	};
})), 
// src/tile/TileManager.ts
J, te = e((() => {
	I(), z(), J = class {
		constructor(e, t) {
			this.tileUrlTemplate = e, this.cacheSize = t;
		}
		getTileDirect(e) {
			if (this.cache) return this.cache.getDirect(e);
		}
		async getTile(e) {
			return this.cache ? await this.cache.get(e) : Promise.reject(/* @__PURE__ */ Error("Cache not initialized"));
		}
		async initCache() {
			if (this.cache) return this.cache;
			{
				let e;
				{
					let { BrowserTileFetcher: t } = await Promise.resolve().then(() => (ee(), K));
					e = new t();
				}
				let t = (e) => e.close(), n = new R(this.tileUrlTemplate, e), r = new P(this.cacheSize, (e) => `${e.z}/${e.x}/${e.y}`, (e) => n.loadTile(e), t);
				return this.cache = r, r;
			}
		}
	};
})), 
// src/tile/Tile.ts
Y, ne = e((() => {
	Y = class {
		constructor(e, t) {
			this.width = e, this.height = t, this.cache = new Float64Array(e * t), this.cache.fill(NaN);
		}
		getElevation(e) {
			if (e.x < 0 || e.x >= this.width) throw Error(`Invalid x position: ${e.x}. Must be between 0 and ${this.width - 1}`);
			if (e.y < 0 || e.y >= this.height) throw Error(`Invalid y position: ${e.y}. Must be between 0 and ${this.height - 1}`);
			let t = (e.y * this.width + e.x) * 4;
			if (isNaN(this.cache[t])) {
				let e = this.getRGBFromImageData(t), n = this.decodeElevation(e);
				return this.cache[t] = n, n;
			}
			return this.cache[t];
		}
		decodeElevation(e) {
			let t = e.red * 256 + e.green + e.blue / 256 - 32768;
			return Math.round(t * 100) / 100;
		}
	};
})), 
// src/tile/index.ts
X = e((() => {
	te(), ne();
}));
X(), g();
var re = m("ElevationProvider"), n = class {
	constructor(e = {}) {
		this.config = {
			zoomLevel: e.zoomLevel ?? 12,
			cacheSize: e.cacheSize ?? 100,
			tileUrlTemplate: e.tileUrlTemplate ?? "https://tiles.mapterhorn.com/{z}/{x}/{y}.webp",
			tileSize: e.tileSize ?? 512,
			attribution: e.attribution ?? {
				text: "Mapterhorn elevation data. See mapterhorn.com/attribution/ for details.",
				url: "https://mapterhorn.com/attribution/"
			}
		}, re.dir("Config :", this.config), this.validateConfig(), this.tileManager = new J(this.config.tileUrlTemplate, this.config.cacheSize), this.calculator = new s(this.tileManager, this.config.tileSize), this.batchCalculator = new k(this.calculator);
	}
	getConfig() {
		return { ...this.config };
	}
	getAttribution() {
		return this.config.attribution;
	}
	async getElevation(e, t, n) {
		await this.tileManager.initCache();
		let r = n?.interpolation ?? !0, i = {
			latitude: e,
			longitude: t
		};
		return await this.calculator.getElevation(i, this.config.zoomLevel, r);
	}
	async setElevations(e, t) {
		await this.tileManager.initCache();
		let n = t?.interpolation ?? !0;
		await this.batchCalculator.setElevations(e, this.config.zoomLevel, n);
	}
	async getElevationsAlong(e, t) {
		await this.tileManager.initCache();
		let n = t?.step ?? 10, r = t?.minDistance ?? 1, i = t?.interpolation ?? !0, a = t?.smoothingOptions, o = t?.filterOptions;
		return this.batchCalculator.getElevationsAlong(e, this.config.zoomLevel, n, r, i, a, o);
	}
	validateConfig() {
		let { zoomLevel: e, cacheSize: t } = this.config;
		if (!Number.isInteger(e) || e < 0 || e > 15) throw Error(`Invalid zoom level: ${e}. Must be an integer between 0 and 15`);
		if (!Number.isInteger(t) || t <= 0) throw Error(`Invalid cache size: ${t}. Must be a positive integer`);
		let { tileSize: n } = this.config;
		if (!Number.isInteger(n) || n <= 0 || n & n - 1) throw Error(`Invalid tile size: ${n}. Must be a positive power of 2`);
	}
}, 
// src/utils/ElevationGain.ts
Q = Object.freeze({
	raw: Object.freeze({
		thresholdM: 0,
		smoothWindowM: 0
	}),
	barometric: Object.freeze({
		thresholdM: 2,
		smoothWindowM: 15
	}),
	dem: Object.freeze({
		thresholdM: 3,
		smoothWindowM: 30
	}),
	gps: Object.freeze({
		thresholdM: 10,
		smoothWindowM: 50
	})
}), r = class e {
	static compute(t, n = {}) {
		return e.computeProfile(b.cumulativeDistances(t), t.map((e) => e.elevation), n);
	}
	static computeProfile(t, n, r = {}) {
		let { thresholdM: i, smoothWindowM: a } = e.resolveOptions(r);
		if (t.length !== n.length) throw Error(`distances (${t.length}) and elevations (${n.length}) must have the same length`);
		let o = E.smoothProfile(t, n, a), s = 0, c = 0;
		for (let e = 1; e < o.length; e++) {
			let t = o[e] - o[e - 1];
			t > 0 ? s += t : c -= t;
		}
		let l = i > 0 ? e.accumulate(o, i) : {
			gain: s,
			loss: c,
			legCount: 0
		};
		return {
			gainM: l.gain,
			lossM: l.loss,
			rawGainM: s,
			rawLossM: c,
			thresholdM: i,
			smoothWindowM: a,
			legCount: l.legCount
		};
	}
	static resolveOptions(e) {
		let t = e.preset ?? "dem", n = Object.prototype.hasOwnProperty.call(Q, t) ? Q[t] : void 0;
		if (!n) throw Error(`Unknown elevation gain preset '${t}': expected one of ${Object.keys(Q).join(", ")}`);
		let r = e.thresholdM ?? n.thresholdM, i = e.smoothWindowM ?? n.smoothWindowM;
		if (!(Number.isFinite(r) && r >= 0)) throw Error(`thresholdM must be finite and >= 0, was ${r}`);
		if (!(Number.isFinite(i) && i >= 0)) throw Error(`smoothWindowM must be finite and >= 0, was ${i}`);
		return {
			thresholdM: r,
			smoothWindowM: i
		};
	}
	static accumulate(e, t) {
		let n = 0, r = 0, i = 0, a = e[0], o = e[0], s = 0, c = 0, l = 0, u = e[0], d = e[0];
		for (let f = 1; f < e.length; f++) {
			let p = e[f];
			l === 0 ? (p > a && (a = p, s = f), p < o && (o = p, c = f), a - o >= t && (s > c ? (l = 1, u = o, d = a) : (l = -1, u = a, d = o))) : l > 0 ? p > d ? d = p : d - p >= t && (n += d - u, i++, u = d, d = p, l = -1) : p < d ? d = p : p - d >= t && (r += u - d, i++, u = d, d = p, l = 1);
		}
		return l > 0 ? (n += d - u, i++) : l < 0 && (r += u - d, i++), {
			gain: n,
			loss: r,
			legCount: i
		};
	}
};
export { Q as ELEVATION_GAIN_PRESETS, r as ElevationGain, n as ElevationProvider, n as default, E as ElevationSmoother };

//# sourceMappingURL=index.esm.js.map