//#region src/shape.ts
var e = {
	leftEye: {
		start: 0,
		count: 8
	},
	leftIris: {
		start: 8,
		count: 2
	},
	rightEye: {
		start: 10,
		count: 8
	},
	rightIris: {
		start: 18,
		count: 2
	},
	nose: {
		start: 20,
		count: 4
	},
	opening: {
		start: 24,
		count: 8
	},
	lips: {
		start: 32,
		count: 4
	},
	outline: {
		start: 36,
		count: 10
	}
};
Object.keys(e);
var t = e.nose.start + 1, n = e.nose.start, r = e.outline.start + 4, i = e.outline.start + 9, a = (e, t) => ({
	x: e[2 * t],
	y: e[2 * t + 1]
}), o = (e, { start: t, count: n }) => Array.from({ length: n }, (n, r) => a(e, t + r));
function s(e) {
	return {
		x: e.reduce((e, t) => e + t.x, 0) / e.length,
		y: e.reduce((e, t) => e + t.y, 0) / e.length
	};
}
function c(e) {
	let t = {
		x0: Infinity,
		y0: Infinity,
		x1: -Infinity,
		y1: -Infinity
	};
	for (let n = 0; n < e.length; n += 2) t.x0 = Math.min(t.x0, e[n]), t.x1 = Math.max(t.x1, e[n]), t.y0 = Math.min(t.y0, e[n + 1]), t.y1 = Math.max(t.y1, e[n + 1]);
	return t;
}
function l(e, t, n, r) {
	return e.map((e, i) => {
		let a = i >> 1;
		return a >= t.start && a < t.start + t.count ? e + (i % 2 ? r : n) : e;
	});
}
function u(e, t, n) {
	let r = [...e];
	return r[2 * t] = n.x, r[2 * t + 1] = n.y, r;
}
var d = [
	.181,
	.366,
	.203,
	.355,
	.251,
	.344,
	.311,
	.344,
	.37,
	.371,
	.337,
	.376,
	.253,
	.385,
	.221,
	.382,
	.275,
	.361,
	.315,
	.361,
	.63,
	.371,
	.689,
	.344,
	.749,
	.344,
	.797,
	.355,
	.819,
	.366,
	.779,
	.382,
	.747,
	.385,
	.663,
	.376,
	.725,
	.361,
	.764,
	.361,
	.5,
	.421,
	.5,
	.562,
	.37,
	.555,
	.63,
	.555,
	.288,
	.691,
	.36,
	.688,
	.5,
	.696,
	.64,
	.688,
	.712,
	.691,
	.64,
	.737,
	.5,
	.764,
	.36,
	.737,
	.272,
	.69,
	.5,
	.665,
	.728,
	.69,
	.5,
	.821,
	0,
	.326,
	.051,
	.668,
	.11,
	.796,
	.262,
	.927,
	.5,
	1,
	.738,
	.927,
	.89,
	.796,
	.949,
	.668,
	1,
	.326,
	.5,
	0
];
function f(e) {
	return d.map((t, n) => n % 2 ? e.y0 + t * (e.y1 - e.y0) : e.x0 + t * (e.x1 - e.x0));
}
//#endregion
//#region src/cover.ts
var p = {
	eye: .05,
	mouth: .05,
	iris: {
		from: .85,
		to: 1.15
	}
}, m = "portrait-tools", h = `${m}.retouch`, g = `${m}.warp`, _ = `${m}.panel`, v = [
	{
		key: "irises",
		group: "Eyes",
		label: "Irises",
		tip: "Brightens the coloured part of the eyes and makes its colour a little richer",
		min: 0,
		history: "Irises"
	},
	{
		key: "whites",
		group: "Eyes",
		label: "Whites",
		tip: "Brightens the whites of the eyes and takes out redness",
		min: 0,
		history: "Eye Whites"
	},
	{
		key: "eyeSize",
		group: "Eyes",
		label: "Size",
		tip: "Makes the eyes larger or smaller",
		min: -100,
		history: "Eye Size"
	},
	{
		key: "teeth",
		group: "Mouth",
		label: "Whiten teeth",
		tip: "Takes the yellow out of the teeth and brightens them a little; lips and gums keep their colour",
		min: 0,
		history: "Whiten Teeth"
	},
	{
		key: "mouthWidth",
		group: "Mouth",
		label: "Width",
		tip: "Makes the mouth wider or narrower",
		min: -100,
		history: "Mouth Width"
	},
	{
		key: "smile",
		group: "Mouth",
		label: "Smile",
		tip: "Lifts or lowers the corners of the mouth",
		min: -100,
		history: "Smile"
	},
	{
		key: "noseWidth",
		group: "Nose",
		label: "Width",
		tip: "Makes the nose wider or narrower",
		min: -100,
		history: "Nose Width"
	},
	{
		key: "faceWidth",
		group: "Face",
		label: "Width",
		tip: "Makes the whole face wider or slimmer",
		min: -100,
		history: "Face Width"
	},
	{
		key: "jaw",
		group: "Face",
		label: "Jaw",
		tip: "Makes the jaw wider or slimmer",
		min: -100,
		history: "Jaw"
	},
	{
		key: "chin",
		group: "Face",
		label: "Chin",
		tip: "Makes the chin longer or shorter",
		min: -100,
		history: "Chin"
	}
], ee = [
	"Eyes",
	"Mouth",
	"Nose",
	"Face"
], y = {
	irises: 0,
	whites: 0,
	eyeSize: 0,
	teeth: 0,
	mouthWidth: 0,
	smile: 0,
	noseWidth: 0,
	faceWidth: 0,
	jaw: 0,
	chin: 0
}, b = `${h}.faces`, x = (e) => typeof e == "number" && Number.isFinite(e);
function S(e, t) {
	let n = v.find((t) => t.key === e)?.min ?? 0;
	return Math.min(100, Math.max(n, Math.round(t)));
}
function C(e) {
	if (typeof e != "object" || !e) return null;
	let { points: t, settings: n } = e;
	if (!Array.isArray(t) || t.length !== 92 || !t.every(x)) return null;
	let r = typeof n == "object" && n ? n : {}, i = { ...y };
	for (let { key: e } of v) {
		let t = r[e];
		x(t) && (i[e] = S(e, t));
	}
	return {
		points: t,
		settings: i
	};
}
function w(e) {
	let t = e[b];
	return Array.isArray(t) ? t.map(C).filter((e) => e !== null).slice(0, 8) : [];
}
//#endregion
//#region src/warp.ts
var te = {
	faceWidth: .14,
	jaw: .17,
	chin: .07,
	noseWidth: .22,
	mouthWidth: .15,
	smile: .85,
	eyeSize: .2
}, T = (e) => e >= 1 ? 0 : (1 - e) ** 3;
function E(i, c, l) {
	let u = (e) => {
		let t = a(i, e);
		return {
			x: t.x * l,
			y: t.y
		};
	}, d = (t) => o(i, e[t]).map((e) => ({
		x: e.x * l,
		y: e.y
	})), f = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), p = d("leftEye"), m = d("rightEye"), h = {
		x: s(m).x - s(p).x,
		y: s(m).y - s(p).y
	}, g = Math.hypot(h.x, h.y);
	if (g < 1e-6) return [];
	let _ = {
		x: h.x / g,
		y: h.y / g
	}, v = d("outline"), ee = s([
		v[0],
		v[8],
		v[2],
		v[6]
	]), y = Math.max(f(v[0], v[8]), f(v[2], v[6])) / 2, b = f(v[9], u(r)), x = f(u(t), u(r)), S = d("lips"), C = s([S[0], S[2]]), w = f(S[0], S[2]) / 2, [, , T, E] = d("nose"), D = f(T, E) / 2, O = [], k = (e) => {
		let t = {
			axis: _,
			scaleX: 0,
			scaleY: 0,
			shift: 0,
			bend: 0,
			...e
		};
		(t.scaleX !== 0 || t.scaleY !== 0 || t.shift !== 0 || t.bend !== 0) && t.radii.x > 1e-6 && t.radii.y > 1e-6 && O.push(t);
	}, A = (e) => c[e] / 100 * te[e];
	k({
		centre: ee,
		radii: {
			x: 1.9 * y,
			y: .95 * b
		},
		scaleX: -A("faceWidth")
	}), k({
		centre: s([v[2], v[6]]),
		radii: {
			x: 1.8 * y,
			y: 1.05 * x
		},
		scaleX: -A("jaw")
	}), k({
		centre: u(r),
		radii: {
			x: 1.2 * y,
			y: .9 * x
		},
		shift: -A("chin") * b
	}), k({
		centre: s([T, E]),
		radii: {
			x: 2.3 * D,
			y: 1.1 * f(u(n), u(t)) + D
		},
		scaleX: -A("noseWidth")
	}), k({
		centre: C,
		radii: {
			x: 1.8 * w,
			y: 1.4 * w
		},
		scaleX: -A("mouthWidth")
	}), k({
		centre: C,
		radii: {
			x: 1.8 * w,
			y: 1.4 * w
		},
		bend: A("smile") * w
	});
	for (let e of [p, m]) {
		let t = 2.1 * (f(e[0], e[4]) / 2);
		k({
			centre: s(e),
			radii: {
				x: t,
				y: t
			},
			scaleX: -A("eyeSize"),
			scaleY: -A("eyeSize")
		});
	}
	return O;
}
function D(e, t) {
	let n = e.x - t.centre.x, r = e.y - t.centre.y, i = n * t.axis.x + r * t.axis.y, a = -n * t.axis.y + r * t.axis.x, o = i / t.radii.x, s = a / t.radii.y, c = T(o * o + s * s);
	if (c === 0) return e;
	let l = c * t.scaleX * i, u = c * (t.scaleY * a + t.shift + t.bend * o * o);
	return {
		x: e.x + l * t.axis.x - u * t.axis.y,
		y: e.y + l * t.axis.y + u * t.axis.x
	};
}
var O = (e) => Math.min(1, Math.max(0, e));
function k(e, t, n) {
	if (t.length === 0) return e;
	let r = {
		x: e.x * n,
		y: e.y
	}, i = r;
	for (let e of t) i = D(i, e);
	if (i === r) return e;
	let a = {
		x: i.x / n,
		y: i.y
	};
	return e.x >= 0 && e.x <= 1 && e.y >= 0 && e.y <= 1 ? {
		x: O(a.x),
		y: O(a.y)
	} : a;
}
function A(e, t, n) {
	let r = {
		x: e.x * n,
		y: e.y
	};
	for (let e of [...t].reverse()) {
		let t = r;
		for (let n = 0; n < 40; n++) {
			let n = D(r, e), i = t.x - n.x, a = t.y - n.y;
			if (r = {
				x: r.x + i,
				y: r.y + a
			}, Math.abs(i) + Math.abs(a) < 1e-9) break;
		}
	}
	return {
		x: r.x / n,
		y: r.y
	};
}
//#endregion
//#region src/pack.ts
var j = 64, M = {
	count: "ptFaces",
	lids: "ptLids",
	irises: "ptIrises",
	eyes: "ptEyes",
	openings: "ptOpenings",
	mouths: "ptMouths",
	amounts: "ptAmounts"
}, N = {
	count: "ptMoves",
	places: "ptPlaces",
	pushes: "ptPushes",
	axes: "ptAxes"
}, ne = (e) => `${h}.${M[e]}`, P = (e) => `${g}.${N[e]}`, F = {
	lids: 64,
	irises: 16,
	eyes: 16,
	openings: 32,
	mouths: 8,
	amounts: 8
}, I = (e) => Array(e).fill(0), re = (e) => e.flatMap((e) => [e.x, e.y]), ie = ({ settings: e }) => e.irises > 0 || e.whites > 0 || e.teeth > 0;
function ae(t, n) {
	let r = (e, t) => Math.hypot((e.x - t.x) * n, e.y - t.y), i = (e, t) => {
		let n = s(e);
		return [
			n.x,
			n.y,
			Math.max(...e.map((e) => r(e, n))) + t
		];
	}, a = {
		lids: [],
		irises: [],
		eyes: [],
		openings: [],
		mouths: [],
		amounts: []
	}, c = t.filter(ie);
	for (let { points: t, settings: n } of c) {
		for (let [n, s] of [["leftEye", "leftIris"], ["rightEye", "rightIris"]]) {
			let c = o(t, e[n]), [l, u] = o(t, e[s]), d = p.eye * r(c[0], c[4]);
			a.lids.push(...re(c)), a.irises.push(l.x, l.y, r(l, u), d), a.eyes.push(...i(c, d), 0);
		}
		let s = o(t, e.opening), c = p.mouth * r(s[0], s[4]);
		a.openings.push(...re(s)), a.mouths.push(...i(s, c), c), a.amounts.push(n.irises / 100, n.whites / 100, n.teeth / 100, 0);
	}
	let l = { [ne("count")]: c.length };
	for (let e of Object.keys(F)) l[ne(e)] = [...a[e], ...I(4 * F[e] - a[e].length)];
	return l;
}
function oe(e, t) {
	let n = I(4 * j), r = I(4 * j), i = I(2 * j);
	return e.forEach((e, a) => {
		n.splice(4 * a, 4, e.centre.x / t, e.centre.y, e.radii.x, e.radii.y), r.splice(4 * a, 4, e.scaleX, e.scaleY, e.shift, e.bend), i.splice(2 * a, 2, e.axis.x, e.axis.y);
	}), {
		[P("count")]: e.length,
		[P("places")]: n,
		[P("pushes")]: r,
		[P("axes")]: i
	};
}
var se = (e, t) => e.flatMap((e) => E(e.points, e.settings, t));
function ce(e, t) {
	return {
		[b]: e,
		...ae(e, t),
		...oe(se(e, t), t)
	};
}
//#endregion
//#region src/rt.ts
var L, R;
function le(e) {
	R = e, L = e.react;
}
//#endregion
//#region src/store.ts
var ue = null;
function de() {
	ue = R.stores.create()(() => ({
		panels: 0,
		selected: 0,
		work: null,
		error: null
	}));
}
function z() {
	if (!ue) throw Error("Portrait Tools' store is used before activate()");
	return ue;
}
//#endregion
//#region src/edit.ts
var B = () => R.stores.useDevelopStore.getState(), V = () => w(B().paramBag);
function fe() {
	let { width: e, height: t } = B().sourceSize;
	return e > 0 && t > 0 ? e / t : null;
}
var pe = (e) => ({
	...e,
	points: e.points.map((e) => Math.round(e * 1e6) / 1e6)
});
function me(e) {
	let t = fe();
	t !== null && B().setDynParams(ce(e.map(pe), t));
}
function H(e, t) {
	B().commitEdit(`Portrait: ${e}`, { detail: t });
}
function he(e, t) {
	let n = V();
	n[e] && me(n.map((n, r) => r === e ? {
		...n,
		...t
	} : n));
}
function ge(e, t, n) {
	let r = V()[e];
	r && he(e, { settings: {
		...r.settings,
		[t.key]: S(t.key, n)
	} });
}
function _e(e) {
	let t = V(), n = e.slice(0, 8 - t.length);
	if (n.length === 0) return 0;
	let r = (e) => c(e.points).x0, i = [...t, ...n].sort((e, t) => r(e) - r(t));
	return me(i), z().setState({ selected: Math.min(...n.map((e) => i.indexOf(e))) }), n.length;
}
function ve(e) {
	let t = V();
	t[e] && (me(t.filter((t, n) => n !== e)), z().setState({ selected: Math.max(0, Math.min(e, t.length - 2)) }), H("Delete Face", `Face ${e + 1}`));
}
function ye() {
	let e = V().length;
	B().setDynParams(ce([], fe() ?? 1)), z().setState({ selected: 0 }), H("Reset", `${e} ${e === 1 ? "face" : "faces"} removed`);
}
//#endregion
//#region src/model/landmark-worker.ts?worker&inline
var be = "(function(){async function e(e){if(typeof importScripts==`function`)importScripts(e.toString());else{let t=document.createElement(`script`);return t.src=e.toString(),t.crossOrigin=`anonymous`,new Promise((e,n)=>{t.addEventListener(`load`,()=>{e()},!1),t.addEventListener(`error`,e=>{n(e)},!1),document.body.appendChild(t)})}}var t=async(t,n,r,i,a)=>{if(n&&await e(n),!self.ModuleFactory||r&&(await e(r),!self.ModuleFactory))throw Error(`ModuleFactory not set.`);if(self.Module&&a){let e=self.Module;e.locateFile=a.locateFile,a.mainScriptUrlOrBlob&&(e.mainScriptUrlOrBlob=a.mainScriptUrlOrBlob)}let o=await self.ModuleFactory(self.Module||a);return self.ModuleFactory=self.Module=void 0,new t(o,i)},n={NONE:0,FLOAT32:1,INT32:2,UINT8:3,INT64:4,STRING:5,BOOL:6,INT16:7,COMPLEX64:8,INT8:9,FLOAT16:10,FLOAT64:11,COMPLEX128:12,UINT64:13,RESOURCE:14,VARIANT:15,UINT32:16,UINT16:17,INT4:18,BFLOAT16:19},r={[n.NONE]:`NONE`,[n.FLOAT32]:`FLOAT32`,[n.INT32]:`INT32`,[n.UINT8]:`UINT8`,[n.INT64]:`INT64`,[n.STRING]:`STRING`,[n.BOOL]:`BOOL`,[n.INT16]:`INT16`,[n.COMPLEX64]:`COMPLEX64`,[n.INT8]:`INT8`,[n.FLOAT16]:`FLOAT16`,[n.FLOAT64]:`FLOAT64`,[n.COMPLEX128]:`COMPLEX128`,[n.UINT64]:`UINT64`,[n.RESOURCE]:`RESOURCE`,[n.VARIANT]:`VARIANT`,[n.UINT32]:`UINT32`,[n.UINT16]:`UINT16`,[n.INT4]:`INT4`,[n.BFLOAT16]:`BFLOAT16`},i={HOST_MEMORY:1,WEB_GPU_BUFFER:20,WEB_GPU_BUFFER_FP16:21,WEB_GPU_BUFFER_PACKED:26},a={[i.HOST_MEMORY]:`HOST_MEMORY`,[i.WEB_GPU_BUFFER]:`WEB_GPU_BUFFER`,[i.WEB_GPU_BUFFER_FP16]:`WEB_GPU_BUFFER_FP16`,[i.WEB_GPU_BUFFER_PACKED]:`WEB_GPU_BUFFER_PACKED`},o=typeof Float16Array<`u`?Float16Array:void 0,s=typeof BigInt64Array<`u`?BigInt64Array:void 0,c=typeof BigUint64Array<`u`?BigUint64Array:void 0,l=Object.freeze([{dtype:`float32`,typedArrayConstructor:Float32Array,elementType:n.FLOAT32},{dtype:`int32`,typedArrayConstructor:Int32Array,elementType:n.INT32},{dtype:`uint8`,typedArrayConstructor:Uint8Array,elementType:n.UINT8},{dtype:`int8`,typedArrayConstructor:Int8Array,elementType:n.INT8},{dtype:`bool`,typedArrayConstructor:Uint8Array,elementType:n.BOOL},{dtype:`uint16`,typedArrayConstructor:Uint16Array,elementType:n.UINT16},{dtype:`int16`,typedArrayConstructor:Int16Array,elementType:n.INT16},{dtype:`float16`,typedArrayConstructor:o,elementType:n.FLOAT16},{dtype:`int64`,typedArrayConstructor:s,elementType:n.INT64},{dtype:`uint64`,typedArrayConstructor:c,elementType:n.UINT64},{dtype:`float64`,typedArrayConstructor:Float64Array,elementType:n.FLOAT64}]);function u(e){for(let t of l)if(t.dtype===e||t.typedArrayConstructor===e||t.typedArrayConstructor&&e instanceof t.typedArrayConstructor||t.elementType===e)return t;throw typeof e==`string`?Error(`DType ${e} is not supported.`):e instanceof Object?Error(`Typed array ${`name`in e?e.name:e.constructor.name} is not supported.`):Error(`Element type ${r[e]??e} is not supported.`)}var d=class extends Error{constructor(){super(`LiteRT is not initialized yet. Please call loadLiteRt() and wait for its promise to resolve to load the LiteRT WASM module.`)}},f=void 0,p=void 0;function m(){if(!f)throw new d;return f}function h(e){f=e}function g(){return p}function _(){return!!p}function v(e){p=e}var y={webgpu:i.WEB_GPU_BUFFER_PACKED,wasm:i.HOST_MEMORY},ee={[i.HOST_MEMORY]:`wasm`,[i.WEB_GPU_BUFFER]:`webgpu`,[i.WEB_GPU_BUFFER_FP16]:`webgpu`,[i.WEB_GPU_BUFFER_PACKED]:`webgpu`},te=[`shader-f16`,`subgroups`],b=class e{constructor(e){this.options=e,this.liteRtEnvironment=m().liteRtWasm.LiteRtEnvironment.create(e.webGpuDevice)}liteRtEnvironment;static async create(t={}){let n=null;if(`webGpuDevice`in t)t.webGpuDevice&&(n=t.webGpuDevice);else try{n=await ne()}catch(e){console.warn(`Failed to create default WebGPU device:`,e)}return new e({...t,webGpuDevice:n})}get webGpuDevice(){return this.options.webGpuDevice}delete(){this.liteRtEnvironment.delete()}};async function ne(){let e=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(!e)throw Error(`No GPU adapter found.`);let t={maxBufferSize:e.limits.maxBufferSize,maxStorageBufferBindingSize:e.limits.maxStorageBufferBindingSize,maxStorageBuffersPerShaderStage:e.limits.maxStorageBuffersPerShaderStage,maxTextureDimension2D:e.limits.maxTextureDimension2D},n=[];for(let t of te)e.features.has(t)&&n.push(t);return await e.requestDevice({requiredFeatures:n,requiredLimits:t})}function x(e){let t=Array(e.size());for(let n=0;n<e.size();++n)t[n]=e.get(n);return e.delete(),t}function S(e,t){for(let n of e)t.push_back(n)}function re(e){let t=e.shift();if(t instanceof m().liteRtWasm.LiteRtTensorHandle)return{liteRtTensorHandle:t};if(ArrayBuffer.isView(t))return{typedArray:t};if(t instanceof GPUBuffer)return{gpuBuffer:t};throw Error(`Unknown type (${t?.constructor.name??t}) provided to create a Tensor`)}function ie(e){return Array.isArray(e[0])||e[0]instanceof Int32Array?{shape:e.shift()}:{}}function C(e){for(;e.length>0&&e[0]===void 0;)e.shift()}function ae(e){return C(e),typeof e[0]==`string`?{dataType:u(e.shift()).dtype}:{}}function oe(e){return C(e),e[0]instanceof b?{environment:e.shift()}:{}}function se(e){return C(e),e[0]instanceof Function?{onDelete:e.shift()}:{}}function ce(e){return{...re(e),...ie(e),...ae(e),...oe(e),...se(e)}}var w=class e{liteRtTensorHandle;get liteRtTensorBuffer(){return console.warn(`liteRtTensorBuffer is deprecated. Use liteRtTensorHandle instead.`),this.liteRtTensorHandle}type;get shape(){return this.type.layout.dimensions}get dtype(){return this.type.dtype}environment;deletedInternal=!1;onDelete;static copyFunctions=/* @__PURE__ */ new Map;constructor(e,t,n,r,i){let{typedArray:a,gpuBuffer:o,liteRtTensorHandle:s,liteRtTensorBuffer:c,shape:l,dataType:u,environment:d,onDelete:f}=ce([e,t,n,r,i]);this.onDelete=f,this.environment=d??m().getDefaultEnvironment();let p=s??c;if(p){if(l)throw Error(`A LiteRtTensorHandle cannot be provided with a shape.`);if(u)throw Error(`A LiteRtTensorHandle cannot be provided with a data type.`);this.liteRtTensorHandle=p}else if(o){if(!l)throw Error(`A GPUBuffer must be provided with a shape.`);if(!u)throw Error(`A GPUBuffer must be provided with a data type.`);let[e,t]=ue(o,l,u,this.environment);this.liteRtTensorHandle=e;let n=this.onDelete;this.onDelete=()=>{m().liteRtWasm.wgpuBufferRelease(t),n?.()}}else if(a)this.liteRtTensorHandle=de(a,l,u,d);else throw Error(`No data provided to create a Tensor.`);this.type=le(this.liteRtTensorHandle)}static fromTypedArray(t,n,r){return new e(t,n,r)}static placeholderCounter=0;static createPlaceholder(t={}){let n=m().liteRtWasm,r=t.shape??[1],i=t.dataType??`float32`,a=t.name||`placeholder_${e.placeholderCounter++}`,o=new n.VectorInt32;S(r,o);let s=n.LiteRtLayout.create(o);o.delete();let c=n.LiteRtRankedTensorType.create({value:u(i).elementType},s);s.delete();let l=n.LiteRtTensorHandle.createPlaceholder(c,a);return c.delete(),new e(l,t.environment)}ensureNotDeleted(){if(this.deleted)throw Error(`Tensor is deleted and cannot be used.`)}add(e){return fe(this,e)}mul(e){return pe(this,e)}sub(e){return me(this,e)}div(e){return he(this,e)}pow(e){return ge(this,e)}minimum(e){return _e(this,e)}maximum(e){return ve(this,e)}floorDiv(e){return ye(this,e)}floorMod(e){return be(this,e)}equal(e){return xe(this,e)}notEqual(e){return Se(this,e)}less(e){return Ce(this,e)}greater(e){return we(this,e)}lessEqual(e){return Te(this,e)}greaterEqual(e){return D(this,e)}logicalAnd(e){return Ee(this,e)}logicalOr(e){return De(this,e)}logicalNot(){return Oe(this)}select(e,t){return ke(this,e,t)}relu(){return Ae(this)}toString(){return this.ensureNotDeleted(),`${this.type.dtype}[${Array.from(this.type.layout.dimensions).join(`, `)}]`}batchMatMul(e,t,n){return je(this,e,t,n)}fullyConnected(e,t){return Me(this,e,t)}softmax(e){return Ne(this,e)}logistic(){return Pe(this)}tanh(){return Fe(this)}gelu(e){return Ie(this,e)}relu6(){return Le(this)}leakyRelu(e){return Re(this,e)}elu(){return ze(this)}hardSwish(){return Be(this)}logSoftmax(){return Ve(this)}conv2d(e,t){return He(this,e,t)}depthwiseConv2d(e,t){return Ue(this,e,t)}reshape(e){return We(this,e)}transpose(e){return Ge(this,e)}concat(e,t=0){return Ke(Array.isArray(e)?[this,...e]:[this,e],t)}slice(e,t){return qe(this,e,t)}pad(e){return Je(this,e)}expandDims(e){return Ye(this,e)}squeeze(e){return Xe(this,e)}tile(e){return Ze(this,e)}unpack(e,t=0){return Qe(this,e,t)}split(e,t=0){return $e(this,e,t)}mean(e,t=!1){return et(this,e,t)}sum(e,t=!1){return tt(this,e,t)}reduceMax(e,t=!1){return nt(this,e,t)}argMax(e=0,t=`int32`){return rt(this,e,t)}resizeBilinear(e,t,n){return it(this,e,t,n)}resizeNearestNeighbor(e,t,n){return at(this,e,t,n)}maxPool2d(e,t,n){return ot(this,e,t,n)}avgPool2d(e,t,n){return st(this,e,t,n)}transposeConv2d(e,t,n={}){return ct(this,e,t,n)}gather(e,t=0,n=0){return lt(this,e,t,n)}gatherNd(e){return ut(this,e)}oneHot(e,t=1,n=0,r=-1){return dt(this,e,t,n,r)}embeddingLookup(e){return ft(this,e)}topK(e){return pt(this,e)}nonMaxSuppression(e,t,n={}){return mt(this,e,t,n)}cumsum(e=0,t=!1,n=!1){return ht(this,e,t,n)}reverse(e){return gt(this,e)}spaceToDepth(e){return _t(this,e)}depthToSpace(e){return vt(this,e)}pRelu(e){return yt(this,e)}dynamicUpdateSlice(e,t){return bt(this,e,t)}abs(){return xt(this)}neg(){return St(this)}sqrt(){return Ct(this)}rsqrt(){return wt(this)}exp(){return Tt(this)}log(){return Et(this)}sin(){return Dt(this)}cos(){return Ot(this)}ceil(){return kt(this)}floor(){return At(this)}round(){return jt(this)}async data(){if(this.ensureNotDeleted(),this.liteRtTensorHandle.bufferType().value===i.HOST_MEMORY)return this.toTypedArray();let e=await this.copyTo(`wasm`),t=await e.data();return e.delete(),t}toTypedArray(){this.ensureNotDeleted();let e=m().liteRtWasm;if(this.liteRtTensorHandle.isWebGpuMemory())throw Error(`Cannot convert a Tensor with WebGPU memory to a TypedArray.`);if(this.liteRtTensorHandle.bufferType().value!==e.LiteRtTensorBufferType.HOST_MEMORY.value)throw Error(`Cannot convert a Tensor with non-host memory to a TypedArray.`);if(this.liteRtTensorHandle.size()!==this.liteRtTensorHandle.packedSize()||this.liteRtTensorHandle.offset()!==0)throw Error(`Tensors with strides or padding are not yet supported.`);let t=this.liteRtTensorHandle.tensorType(),n=t.elementType(),i=e.liteRtGetByteWidth(n);t.delete();let a=u(n.value).typedArrayConstructor;if(a===void 0)throw Error(`DType ${r[n.value]} is not supported in this environment (missing TypedArray constructor).`);if(a.BYTES_PER_ELEMENT!==i)throw Error(`Byte width ${i} of the tensor's element type ${r[n.value]} does not match the expected byte width ${a.BYTES_PER_ELEMENT} of the ${a.name}.`);let o=this.liteRtTensorHandle.lock(m().liteRtWasm.LiteRtTensorBufferLockMode.READ);try{let t=e.HEAPU8.slice(o,o+this.liteRtTensorHandle.packedSize());return new a(t.buffer,t.byteOffset,t.byteLength/i)}finally{this.liteRtTensorHandle.unlock()}}getBufferType(){return this.ensureNotDeleted(),this.liteRtTensorHandle.bufferType().value}toGpuBuffer(){this.ensureNotDeleted();let e=m().liteRtWasm;if(!this.liteRtTensorHandle.isWebGpuMemory())throw Error(`Cannot convert a Tensor with non-WebGPU memory to a GPUBuffer.`);let t=this.liteRtTensorHandle.bufferType().value;if(t!==e.LiteRtTensorBufferType.WEB_GPU_BUFFER.value&&t!==e.LiteRtTensorBufferType.WEB_GPU_BUFFER_PACKED.value)throw Error(`Cannot convert a Tensor with host memory to a GPUBuffer.`);if(this.liteRtTensorHandle.size()!==this.liteRtTensorHandle.packedSize()||this.liteRtTensorHandle.offset()!==0)throw Error(`Tensors with strides or padding are not yet supported.`);let n=this.liteRtTensorHandle.getWebGpuBuffer();return e.WebGPU.getJsObject(n)}getCopyFunctionSet(t){this.ensureNotDeleted();let n=this.getBufferType(),r=e.copyFunctions.get(n);if(!r)throw Error(`TensorBufferType ${a[n]??n} does not support copying or moving`);let i=typeof t==`string`?y[t]:t;if(i==null)throw Error(`Unknown destination '${t}' for copying or moving.`);let o=r.get(i);if(!o){let e=[...r].map(([e])=>a[e]??e);throw Error(`TensorBufferType ${a[n]} does not support copying or moving to ${a[i]}. It supports the following TensorBufferTypes: [${e.join(`, `)}].`)}return[o,i]}async copyTo(e,t){let[n,r]=this.getCopyFunctionSet(e);if(!n.copyTo)throw Error(`Copying to ${a[r]} is not supported by this tensor.`);return n.copyTo(this,t)}async moveTo(e,t){let[n,r]=this.getCopyFunctionSet(e);if(!n.moveTo)throw Error(`Moving to ${a[r]} is not supported by this tensor.`);return n.moveTo(this,t)}get bufferType(){return this.liteRtTensorHandle.bufferType().value}get accelerator(){let e=ee[this.bufferType];if(e===void 0)throw Error(`TensorBufferType ${a[this.bufferType]} has an unknown accelerator type.`);return e}get deleted(){return this.deletedInternal}delete(){this.deletedInternal||(this.deletedInternal=!0,this.liteRtTensorHandle.delete(),this.onDelete?.())}};function le(e){let t=e.tensorType(),n=t.elementType(),r=t.layout(),i=r.dimensions();return r.delete(),t.delete(),{dtype:u(n.value).dtype,layout:{dimensions:x(i)}}}function ue(e,t,n,r){let i=m().liteRtWasm,a=new i.VectorInt32;S(t,a);let o=i.LiteRtLayout.create(a);a.delete();let s=i.LiteRtRankedTensorType.create({value:u(n).elementType},o);o.delete();let c=i.WebGPU.importJsBuffer(e),l=i.LiteRtTensorHandle.createFromWebGpuBuffer(r.liteRtEnvironment,s,i.LiteRtTensorBufferType.WEB_GPU_BUFFER_PACKED,c,e.size);return s.delete(),[l,c]}function de(e,t,n,r){let i=m(),a=i.liteRtWasm;r??=i.getDefaultEnvironment();let o=n?u(n).elementType:u(e).elementType,s=new a.VectorInt32;S(t??[e.length],s);let c=a.LiteRtLayout.create(s);s.delete();let l=c.numElements();if(e.length!==l)throw c.delete(),Error(`Number of elements ${e.length} of the provided TypedArray does not match the expected number of elements ${l}.`);let d=a.LiteRtRankedTensorType.create({value:o},c);c.delete();let f=e.constructor.BYTES_PER_ELEMENT*e.length,p=d.bytes();if(f!==p)throw d.delete(),Error(`Byte length ${f} of the provided TypedArray does not match the expected buffer size ${p}.`);let h=a.LiteRtTensorHandle.createManaged(r.liteRtEnvironment,a.LiteRtTensorBufferType.HOST_MEMORY,d,f);d.delete();let g=h.lock(a.LiteRtTensorBufferLockMode.WRITE);try{let t=new Uint8Array(e.buffer,e.byteOffset,e.byteLength);a.HEAPU8.set(t,g)}finally{h.unlock()}return h}function T(e){return(t,n)=>{if(t.environment!==n.environment)throw Error(`Cannot perform arithmetic operations on tensors from different environments.`);return t.ensureNotDeleted(),n.ensureNotDeleted(),new w(e(m().liteRtWasm,t.liteRtTensorHandle,n.liteRtTensorHandle),t.environment)}}function E(e){return t=>(t.ensureNotDeleted(),new w(e(m().liteRtWasm,t.liteRtTensorHandle),t.environment))}var fe=T((e,t,n)=>e.add(t,n)),pe=T((e,t,n)=>e.mul(t,n)),me=T((e,t,n)=>e.sub(t,n)),he=T((e,t,n)=>e.div(t,n)),ge=T((e,t,n)=>e.pow(t,n)),_e=T((e,t,n)=>e.minimum(t,n)),ve=T((e,t,n)=>e.maximum(t,n)),ye=T((e,t,n)=>e.floorDiv(t,n)),be=T((e,t,n)=>e.floorMod(t,n)),xe=T((e,t,n)=>e.equal(t,n)),Se=T((e,t,n)=>e.notEqual(t,n)),Ce=T((e,t,n)=>e.less(t,n)),we=T((e,t,n)=>e.greater(t,n)),D=T((e,t,n)=>e.greaterEqual(t,n)),Te=(e,t)=>D(t,e),Ee=T((e,t,n)=>e.logicalAnd(t,n)),De=T((e,t,n)=>e.logicalOr(t,n)),Oe=E((e,t)=>e.logicalNot(t));function ke(e,t,n){return k([e,t,n]),new w(m().liteRtWasm.select(e.liteRtTensorHandle,t.liteRtTensorHandle,n.liteRtTensorHandle),e.environment)}var Ae=E((e,t)=>e.relu(t));function je(e,t,n=!1,r=!1){return e.ensureNotDeleted(),t.ensureNotDeleted(),new w(m().liteRtWasm.batchMatMul(e.liteRtTensorHandle,t.liteRtTensorHandle,n,r),e.environment)}function Me(e,t,n){return e.ensureNotDeleted(),t.ensureNotDeleted(),n?.ensureNotDeleted(),new w(m().liteRtWasm.fullyConnected(e.liteRtTensorHandle,t.liteRtTensorHandle,n?.liteRtTensorHandle),e.environment)}function Ne(e,t=1){return e.ensureNotDeleted(),new w(m().liteRtWasm.softmax(e.liteRtTensorHandle,t),e.environment)}var Pe=E((e,t)=>e.logistic(t)),Fe=E((e,t)=>e.tanh(t));function Ie(e,t=!1){return e.ensureNotDeleted(),new w(m().liteRtWasm.gelu(e.liteRtTensorHandle,t),e.environment)}var Le=E((e,t)=>e.relu6(t));function Re(e,t=.2){return e.ensureNotDeleted(),new w(m().liteRtWasm.leakyRelu(e.liteRtTensorHandle,t),e.environment)}var ze=E((e,t)=>e.elu(t)),Be=E((e,t)=>e.hardSwish(t)),Ve=E((e,t)=>e.logSoftmax(t));function O(e=`SAME`){return typeof e==`number`?e:+(e.toUpperCase()===`VALID`)}function He(e,t,n={}){e.ensureNotDeleted(),t.ensureNotDeleted(),n.bias&&n.bias.ensureNotDeleted();let r=n.strideH??1,i=n.strideW??1,a=O(n.padding),o=n.dilationH??1,s=n.dilationW??1;return new w(m().liteRtWasm.conv2d(e.liteRtTensorHandle,t.liteRtTensorHandle,n.bias?.liteRtTensorHandle,r,i,a,o,s),e.environment)}function Ue(e,t,n={}){e.ensureNotDeleted(),t.ensureNotDeleted(),n.bias&&n.bias.ensureNotDeleted();let r=n.strideH??1,i=n.strideW??1,a=O(n.padding),o=n.depthMultiplier??1,s=n.dilationH??1,c=n.dilationW??1;return new w(m().liteRtWasm.depthwiseConv2d(e.liteRtTensorHandle,t.liteRtTensorHandle,n.bias?.liteRtTensorHandle,r,i,a,o,s,c),e.environment)}function We(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.reshape(e.liteRtTensorHandle,t),e.environment)}function Ge(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.transpose(e.liteRtTensorHandle,t),e.environment)}function k(e){e=Array.isArray(e)?e:[e];for(let t=0;t<e.length;t++){let n=e[t];if(n.ensureNotDeleted(),n.environment!==e[0].environment)throw Error(`Tensor 0 and tensor ${t} are from different environments`)}}function Ke(e,t=0){if(e.length===0)throw Error(`concat requires at least one input tensor.`);k(e);let n=e[0].type.layout.dimensions.length,r=t<0?t+n:t;if(r<0||r>=n)throw Error(`concat axis ${t} is out of bounds for tensor of rank ${n}.`);let i=m().liteRtWasm,a=e.map(e=>e.liteRtTensorHandle);return new w(i.concatenation(a,r),e[0].environment)}function qe(e,t,n){return e.ensureNotDeleted(),new w(m().liteRtWasm.slice(e.liteRtTensorHandle,t,n),e.environment)}function Je(e,t){e.ensureNotDeleted();let n=e.type.layout.dimensions.length,r,i=!1;if(t instanceof w){if(k([e,t]),t.type.dtype!==`int32`)throw Error(`pad requires paddings tensor to have dtype 'int32', but got '${t.type.dtype}'.`);let i=t.type.layout.dimensions;if(i.length!==2||i[0]!==n||i[1]!==2)throw Error(`pad requires paddings shape to be [${n}, 2], but got [${i.join(`, `)}].`);r=t}else{if(t.length!==n||t.some(e=>e.length!==2))throw Error(`pad requires paddings shape to be [${n}, 2].`);let a=new Int32Array(n*2);for(let e=0;e<n;++e){if(t[e][0]<0||t[e][1]<0)throw Error(`pad values must be non-negative.`);a[e*2]=t[e][0],a[e*2+1]=t[e][1]}r=w.fromTypedArray(a,[n,2],e.environment),i=!0}let a;try{a=m().liteRtWasm.pad(e.liteRtTensorHandle,r.liteRtTensorHandle)}finally{i&&r.delete()}return new w(a,e.environment)}function Ye(e,t){e.ensureNotDeleted();let n=e.type.layout.dimensions.length,r=t<0?t+n+1:t;if(r<0||r>n)throw Error(`expandDims axis ${t} is out of bounds for tensor of rank ${n}.`);return new w(m().liteRtWasm.expandDims(e.liteRtTensorHandle,r),e.environment)}function Xe(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.squeeze(e.liteRtTensorHandle,t),e.environment)}function Ze(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.tile(e.liteRtTensorHandle,t),e.environment)}function Qe(e,t,n=0){e.ensureNotDeleted();let r=e.type.layout.dimensions.length,i=n<0?n+r:n;if(i<0||i>=r)throw Error(`unpack axis ${n} is out of bounds for tensor of rank ${r}.`);return m().liteRtWasm.unpack(e.liteRtTensorHandle,t,i).map(t=>new w(t,e.environment))}function $e(e,t,n=0){e.ensureNotDeleted();let r=e.type.layout.dimensions.length,i=n<0?n+r:n;if(i<0||i>=r)throw Error(`split axis ${n} is out of bounds for tensor of rank ${r}.`);return m().liteRtWasm.split(e.liteRtTensorHandle,i,t).map(t=>new w(t,e.environment))}function et(e,t,n=!1){e.ensureNotDeleted();let r=A(t,e.type.layout.dimensions.length);return new w(m().liteRtWasm.mean(e.liteRtTensorHandle,r,n),e.environment)}function A(e,t){return e===void 0?Array.from({length:t},(e,t)=>t):(typeof e==`number`?[e]:e).map(e=>e<0?e+t:e)}function tt(e,t,n=!1){e.ensureNotDeleted();let r=A(t,e.type.layout.dimensions.length);return new w(m().liteRtWasm.sum(e.liteRtTensorHandle,r,n),e.environment)}function nt(e,t,n=!1){e.ensureNotDeleted();let r;if(t===void 0){let t=e.type.layout.dimensions.length;r=Array.from({length:t},(e,t)=>t)}else r=typeof t==`number`?[t]:t;return new w(m().liteRtWasm.reduceMax(e.liteRtTensorHandle,r,n),e.environment)}function rt(e,t=0,n=`int32`){return e.ensureNotDeleted(),new w(m().liteRtWasm.argMax(e.liteRtTensorHandle,t,n),e.environment)}function it(e,t,n,r){e.ensureNotDeleted();let i=!1,a=!1;return typeof n==`boolean`?(i=n,a=r??!1):n&&(i=n.alignCorners??!1,a=n.halfPixelCenters??!1),new w(m().liteRtWasm.resizeBilinear(e.liteRtTensorHandle,Array.from(t),i,a),e.environment)}function at(e,t,n,r){e.ensureNotDeleted();let i=!1,a=!1;return typeof n==`boolean`?(i=n,a=r??!1):n&&(i=n.alignCorners??!1,a=n.halfPixelCenters??!1),new w(m().liteRtWasm.resizeNearestNeighbor(e.liteRtTensorHandle,Array.from(t),i,a),e.environment)}function j(e,t,n){let r=2,i=2,a=2,o=2,s=0;if(typeof e==`object`&&!Array.isArray(e)){let t=e;t.filterSize!==void 0&&(Array.isArray(t.filterSize)?(r=t.filterSize[0],i=t.filterSize[1]):(r=t.filterSize,i=t.filterSize)),t.filterHeight!==void 0&&(r=t.filterHeight),t.filterWidth!==void 0&&(i=t.filterWidth),t.strides===void 0?(a=r,o=i):Array.isArray(t.strides)?(a=t.strides[0],o=t.strides[1]):(a=t.strides,o=t.strides),t.strideH!==void 0&&(a=t.strideH),t.strideW!==void 0&&(o=t.strideW),s=O(t.padding)}else e!==void 0&&(Array.isArray(e)?(r=e[0],i=e[1]):(r=e,i=e)),t===void 0?(a=r,o=i):Array.isArray(t)?(a=t[0],o=t[1]):(a=t,o=t),s=O(n);return{filterHeight:r,filterWidth:i,strideH:a,strideW:o,paddingVal:s}}function ot(e,t,n,r){e.ensureNotDeleted();let{filterHeight:i,filterWidth:a,strideH:o,strideW:s,paddingVal:c}=j(t,n,r);return new w(m().liteRtWasm.maxPool2d(e.liteRtTensorHandle,i,a,o,s,c),e.environment)}function st(e,t,n,r){e.ensureNotDeleted();let{filterHeight:i,filterWidth:a,strideH:o,strideW:s,paddingVal:c}=j(t,n,r);return new w(m().liteRtWasm.avgPool2d(e.liteRtTensorHandle,i,a,o,s,c),e.environment)}function ct(e,t,n,r={}){k(r.bias?[e,t,r.bias]:[e,t]);let i=1,a=1;r.strides!==void 0&&(Array.isArray(r.strides)?(i=r.strides[0],a=r.strides[1]):(i=r.strides,a=r.strides)),r.strideH!==void 0&&(i=r.strideH),r.strideW!==void 0&&(a=r.strideW);let o=O(r.padding);return new w(m().liteRtWasm.transposeConv2d(e.liteRtTensorHandle,t.liteRtTensorHandle,Array.from(n),r.bias?.liteRtTensorHandle,i,a,o),e.environment)}function lt(e,t,n=0,r=0){return k([e,t]),new w(m().liteRtWasm.gather(e.liteRtTensorHandle,t.liteRtTensorHandle,n,r),e.environment)}function ut(e,t){return k([e,t]),new w(m().liteRtWasm.gatherNd(e.liteRtTensorHandle,t.liteRtTensorHandle),e.environment)}function dt(e,t,n=1,r=0,i=-1){return e.ensureNotDeleted(),new w(m().liteRtWasm.oneHot(e.liteRtTensorHandle,t,n,r,i),e.environment)}var ft=T((e,t,n)=>e.embeddingLookup(t,n));function pt(e,t){e.ensureNotDeleted();let n=m().liteRtWasm.topK(e.liteRtTensorHandle,t);return{values:new w(n[0],e.environment),indices:new w(n[1],e.environment)}}function mt(e,t,n,r={}){k([e,t]);let i=r.iouThreshold??.5,a=r.scoreThreshold??0,o=r.softNmsSigma??0,s=m().liteRtWasm.nonMaxSuppressionV5(e.liteRtTensorHandle,t.liteRtTensorHandle,n,i,a,o);return{selectedIndices:new w(s[0],e.environment),selectedScores:new w(s[1],e.environment),validOutputs:new w(s[2],e.environment)}}function ht(e,t=0,n=!1,r=!1){return e.ensureNotDeleted(),new w(m().liteRtWasm.cumsum(e.liteRtTensorHandle,t,n,r),e.environment)}function gt(e,t){e.ensureNotDeleted();let n=typeof t==`number`?[t]:t;return new w(m().liteRtWasm.reverse(e.liteRtTensorHandle,n),e.environment)}function _t(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.spaceToDepth(e.liteRtTensorHandle,t),e.environment)}function vt(e,t){return e.ensureNotDeleted(),new w(m().liteRtWasm.depthToSpace(e.liteRtTensorHandle,t),e.environment)}var yt=T((e,t,n)=>e.prelu(t,n));function bt(e,t,n){return e.ensureNotDeleted(),t.ensureNotDeleted(),new w(m().liteRtWasm.dynamicUpdateSlice(e.liteRtTensorHandle,t.liteRtTensorHandle,n),e.environment)}var xt=E((e,t)=>e.abs(t)),St=E((e,t)=>e.neg(t)),Ct=E((e,t)=>e.sqrt(t)),wt=E((e,t)=>e.rsqrt(t)),Tt=E((e,t)=>e.exp(t)),Et=E((e,t)=>e.log(t)),Dt=E((e,t)=>e.sin(t)),Ot=E((e,t)=>e.cos(t)),kt=E((e,t)=>e.ceil(t)),At=E((e,t)=>e.floor(t)),jt=E((e,t)=>e.round(t));function Mt(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}var Nt=class{constructor(e,t,n,r){this.signatureIndex=e,this.liteRtModel=t,this.liteRtCompiledModel=n,this.options=r,this.liteRtSimpleSignature=t.getSignature(e);let i=x(this.liteRtSimpleSignature.inputNames()),a=[];for(let r=0;r<i.length;r++){let o=i[r],s=t.getInputTensorType(e,r),c=n.getInputBufferRequirements(e,r);a.push(M(o,r,s,c))}this.inputDetails=Object.freeze(a);let o=x(this.liteRtSimpleSignature.outputNames()),s=[];for(let r=0;r<o.length;r++){let i=o[r],a=t.getOutputTensorType(e,r),c=n.getOutputBufferRequirements(e,r);s.push(M(i,r,a,c))}this.outputDetails=Object.freeze(s)}inputDetails;outputDetails;liteRtSimpleSignature;deletedInternal=!1;get key(){return this.ensureNotDeleted(),this.liteRtSimpleSignature.key()}getInputDetails(){return this.ensureNotDeleted(),this.inputDetails}getOutputDetails(){return this.ensureNotDeleted(),this.outputDetails}async run(e){this.ensureNotDeleted();let t=this.inputsToArray(e),{inputsOnAccelerator:n,cleanup:r}=await this.ensureInputsOnAccelerator(t),i;try{i=await this.runWithArray(n)}finally{r()}return Array.isArray(e)||e instanceof w?i:this.outputsToRecord(i)}inputsToArray(e){if(Array.isArray(e)){if(e.length!==this.inputDetails.length)throw Error(`run() called with ${e.length} inputs, but signature expects ${this.inputDetails.length} inputs`);return e}if(e instanceof w){if(this.inputDetails.length!==1)throw Error(`run() called with a single tensor, but signature expects ${this.inputDetails.length} inputs`);return[e]}let t=[];for(let n of this.inputDetails){if(!(n.name in e))throw Error(`run() called with input record that is missing input ${n.name} with index ${n.index}`);t.push(e[n.name])}return t}outputsToRecord(e){let t={};for(let n=0;n<this.outputDetails.length;n++)t[this.outputDetails[n].name]=e[n];return t}async ensureInputsOnAccelerator(e){let t=[],n=[],r=this.getInputDetails();if(e.length!==r.length)throw Error(`ensureInputsOnAccelerator() called with ${e.length} inputs, but signature expects ${r.length} inputs`);for(let i=0;i<e.length;i++){let a=e[i],o=a.getBufferType(),s=r[i].supportedBufferTypes;if(s.size===0)throw Error(`Tensor ${r[i].name} with index ${r[i].index} has no supported buffer types.`);if(a.type.dtype!==r[i].dtype||!Mt(a.type.layout.dimensions,r[i].shape)){let e=`${r[i].dtype}[${Array.from(r[i].shape).join(`, `)}]`;throw Error(`TensorBuffer ranked tensor type ${a.toString()} does not match expected ranked tensor type ${e}`)}if(s.has(o))n.push(a);else{let e=s.values().next().value,r=await a.copyTo(e);t.push(r),n.push(r)}}return{inputsOnAccelerator:n,cleanup:()=>{for(let e of t)e.delete()}}}async runWithArray(e){for(let t=0;t<e.length;t++){let n=e[t],r=this.liteRtModel.getInputTensorType(this.signatureIndex,t),i=this.liteRtCompiledModel.getInputBufferRequirements(this.signatureIndex,t);m().liteRtWasm.checkTensorBufferCompatible(n.liteRtTensorHandle,r,i),r.delete(),i.delete()}return(await this.liteRtCompiledModel.run(this.signatureIndex,e.map(e=>e.liteRtTensorHandle))).map(e=>new w(e,this.options.environment))}get deleted(){return this.deletedInternal}ensureNotDeleted(){if(this.deleted)throw Error(`CompiledModelSignatureRunner is deleted and cannot be used.`)}delete(){this.deletedInternal||(this.deletedInternal=!0,this.liteRtSimpleSignature.delete())}};function M(e,t,n,r){let i=n.layout(),a=x(i.dimensions());i.delete();let o=new Set(x(r.supportedTypes()).map(({value:e})=>e)),s={name:e,index:t,dtype:u(n.elementType().value).dtype,shape:new Int32Array(a),supportedBufferTypes:o};return n.delete(),r.delete(),s}var N=class{constructor(e,t,n,r){this.model=e,this.liteRtCompiledModel=t,this.options=n,this.onDelete=r;let i=e.liteRtModel.getNumSignatures(),a={};for(let r=0;r<i;r++){let i=new Nt(r,e.liteRtModel,t,n);a[i.key]=i}this.compiledModelSignatureRunners=Object.freeze(a),this.defaultSignature=Object.values(this.signatures)[0],this.key=this.defaultSignature.key}defaultSignature;compiledModelSignatureRunners;key;deletedInternal=!1;get signatures(){return this.ensureNotDeleted(),this.compiledModelSignatureRunners}getInputDetails(){return this.ensureNotDeleted(),this.defaultSignature.getInputDetails()}getOutputDetails(){return this.ensureNotDeleted(),this.defaultSignature.getOutputDetails()}async run(e,t){this.ensureNotDeleted();let[n,r]=this.parseRunInputs(e,t);return await n.run(r)}parseRunInputs(e,t){let n,r;if(typeof e==`string`){if(n=this.signatures[e],!n)throw Error(`No signature named ${e} found in model.`);if(!t)throw Error(`No input provided for signature ${e}`);r=t}else n=this.defaultSignature,r=e;return[n,r]}get deleted(){return this.deletedInternal}ensureNotDeleted(){if(this.deleted)throw Error(`CompiledModel is deleted and cannot be used.`)}get isFullyAccelerated(){return this.ensureNotDeleted(),this.liteRtCompiledModel.isFullyAccelerated()}delete(){if(!this.deletedInternal){this.deletedInternal=!0,this.liteRtCompiledModel.delete(),this.model.delete();for(let e of Object.values(this.compiledModelSignatureRunners))e.delete();this.onDelete()}}};async function Pt(e){let t=await fetch(e);return new Uint8Array(await t.arrayBuffer())}async function Ft(e){let t=0,n=/* @__PURE__ */ new Uint8Array(1024),r=2e9;for(;;){let{done:i,value:a}=await e.read();if(a){if(n.byteLength<t+a.byteLength){if(t+a.byteLength>r)throw Error(`Model is too large (> ${r} bytes).`);let e=new Uint8Array(Math.min(r,Math.max(n.byteLength,a.byteLength)*2));e.set(n),n=e}n.set(a,t),t+=a.byteLength}if(i)break}return n.slice(0,t)}var P=class{constructor(e,t){this.liteRtModel=e,this.onDelete=t}delete(){this.liteRtModel.delete(),this.onDelete()}};function F(e={},t,n){return{environment:t,accelerator:e.accelerator??(t.webGpuDevice?`webgpu`:`wasm`),cpuOptions:e.cpuOptions??{numThreads:n},gpuOptions:e.gpuOptions??{},webNNOptions:e.webNNOptions??{}}}var It=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,1,253,15,65,2,253,15,253,128,2,11]),Lt=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]),I={relaxedSimd:void 0,threads:void 0,jspi:void 0,webnn:void 0};function L(){return`Suspending`in WebAssembly}function Rt(){return typeof navigator<`u`&&!!navigator.ml}async function R(e){try{return await WebAssembly.instantiate(e),{supported:!0}}catch(e){return{supported:!1,error:e}}}var z={relaxedSimd:()=>(I.relaxedSimd===void 0&&(I.relaxedSimd=R(It)),I.relaxedSimd),threads:()=>{if(I.threads===void 0)try{typeof MessageChannel<`u`&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),I.threads=R(Lt)}catch(e){I.threads=Promise.resolve({supported:!1,error:e})}return I.threads},jspi:()=>{if(I.jspi===void 0){let e=L();I.jspi=Promise.resolve({supported:e,error:e?void 0:/* @__PURE__ */ Error(`JSPI is not supported`)})}return I.jspi},webnn:()=>{if(I.webnn===void 0){let e=Rt();I.webnn=Promise.resolve({supported:e,error:e?void 0:/* @__PURE__ */ Error(`WebNN is not supported`)})}return I.webnn}};async function zt(e){let t=z[e]?.();if(!t)throw Error(`Unknown feature: ${e}`);return(await t).supported}async function B(e){let t=z[e]?.();if(!t)throw Error(`Unknown feature: ${e}`);let n=await t;if(!n.supported)throw n.error}function V(e){return typeof e==`object`&&!!e&&!(e instanceof w)&&`shape`in e&&Array.isArray(e.shape)&&(e.shape.length===0||typeof e.shape[0]==`number`)}function Bt(e){if(e.length===0)throw Error(`compile() requires at least one input specification.`);if(e.length===1){let t=e[0];if(typeof t==`object`&&t&&!(t instanceof w)&&!V(t)&&`signatures`in t){let e=t.signatures;if(Array.isArray(e))return e.map((e,t)=>{if(Array.isArray(e))return{name:`signature_${t}`,rawInputs:e};if(typeof e==`object`&&e&&`inputs`in e){let n=Array.isArray(e.inputs)?e.inputs:[e.inputs];return{name:e.name??`signature_${t}`,rawInputs:n}}return{name:`signature_${t}`,rawInputs:[e]}});if(typeof e==`object`&&e)return Object.keys(e).map(t=>{let n=e[t];return{name:t,rawInputs:Array.isArray(n)?n:[n]}})}if(Array.isArray(t)&&t.length>0&&t.every(e=>Array.isArray(e)||typeof e==`object`&&!!e&&!(e instanceof w)&&!V(e)&&`inputs`in e))return t.map((e,t)=>{if(Array.isArray(e))return{name:`signature_${t}`,rawInputs:e};{let n=Array.isArray(e.inputs)?e.inputs:[e.inputs];return{name:e.name??`signature_${t}`,rawInputs:n}}});if(typeof t==`object`&&t&&!(t instanceof w)&&!V(t)&&!Array.isArray(t)){let e=Object.keys(t);if(!e.every(e=>t[e]instanceof w||V(t[e]))&&e.length>0)return e.map(e=>{let n=t[e];return{name:e,rawInputs:Array.isArray(n)?n:[n]}})}}return[{name:`serving_default`,rawInputs:e}]}var Vt=class{constructor(e,t={}){this.fn=e,this.options=t}compiledModels=[];compilationPromise;cacheKeyToSignature=/* @__PURE__ */ new Map;deletedInternal=!1;get compiledModel(){return this.compiledModels.length>0?this.compiledModels[this.compiledModels.length-1]:void 0}get deleted(){return this.deletedInternal}ensureNotDeleted(){if(this.deletedInternal)throw Error(`AuthoredModel is deleted and cannot be used.`)}parseInputs(e,t){let n=[],r=!1,i=!1,a=!1,o=[];if(e.length===1){let t=e[0];t instanceof w||V(t)?(n=[t],r=!0):Array.isArray(t)?(n=t,i=!0):typeof t==`object`&&t&&(o=Object.keys(t).sort(),n=o.map(e=>t[e]),a=!0)}else n=e;let s=[],c=[];for(let e=0;e<n.length;e++){let r=n[e];if(r instanceof w)s.push(r),c.push({shape:r.type.layout.dimensions,dtype:r.type.dtype});else if(!t&&V(r)){let e=r.dataType??`float32`;c.push({shape:r.shape,dtype:e})}else throw Error(`Input at index ${e} is not a valid ${t?`Tensor`:`Tensor or PlaceholderSpec ({ shape: Dimensions, dataType?: DType })`}.`)}let l=a?o.map((e,t)=>`${e}:${c[t].dtype}[${c[t].shape.join(`,`)}]`).join(`;`):c.map(e=>`${e.dtype}[${e.shape.join(`,`)}]`).join(`;`);return{normalizedInputs:c,inputTensors:t?s:void 0,cacheKey:l,isSingleInput:r,isArrayInput:i,isDictInput:a,dictKeys:o}}async compileSignaturesInternal(e){let t=m(),n=t.liteRtWasm,r=this.options.environment??t.getDefaultEnvironment(),i=[],a=/* @__PURE__ */ new Set;for(let t=0;t<e.length;t++){let n=e[t],r=this.parseInputs(n.rawInputs,!1);if(a.has(r.cacheKey))throw Error(`Duplicate signature input specification for '${r.cacheKey}'. Each signature in a compile call must have distinct input shapes or dtypes.`);a.add(r.cacheKey);let o=n.name??(e.length===1?`serving_default`:`signature_${t}`);i.push({name:o,parsed:r})}let o=[],s=[],c=[],l=0,u=0,d=[];try{for(let{name:e,parsed:t}of i){let n=t.normalizedInputs.map((e,n)=>{let i=t.isDictInput?t.dictKeys[n]:`input_${n}`;return w.createPlaceholder({shape:e.shape,dataType:e.dtype,environment:r,name:i})});s.push(...n);let i;if(t.isSingleInput)i=this.fn(n[0]);else if(t.isArrayInput)i=this.fn(n);else if(t.isDictInput){let e={};t.dictKeys.forEach((t,r)=>{e[t]=n[r]}),i=this.fn(e)}else i=this.fn(...n);let a=[],l=`single`,u;if(i instanceof w)a=[i],l=`single`;else if(Array.isArray(i))a=i,l=`array`;else if(typeof i==`object`&&i)u=Object.keys(i),a=u.map(e=>i[e]),l=`dict`;else throw Error(`AuthoredModel function must return a Tensor, Tensor[], or Record<string, Tensor>.`);for(let t=0;t<a.length;t++)if(!(a[t]instanceof w))throw Error(`Output at index ${t} for signature '${e}' is not a Tensor.`);c.push(...a),o.push({name:e,inputHandles:n.map(e=>e.liteRtTensorHandle),outputHandles:a.map(e=>e.liteRtTensorHandle)}),d.push({outputFormat:l,outputDictKeys:u})}let e=n.createModelDataFromTensorGraph(o);l=e.modelDataPtr,u=e.modelSize}finally{for(let e of s)e.delete();for(let e of c)e.delete()}let f=n.loadModel(r.liteRtEnvironment,l,u),p=F(this.options,r,n.getThreadCount()),h;try{h=await n.compileModel(r.liteRtEnvironment,f,p)}catch(e){throw n._free(l),f.delete(),e}let g=new N(new P(f,()=>{n._free(l)}),h,p,()=>{});this.compiledModels.push(g);for(let e=0;e<i.length;e++){let{name:t,parsed:n}=i[e],r=d[e];this.cacheKeyToSignature.set(n.cacheKey,{compiledModel:g,signatureName:t,cacheKey:n.cacheKey,outputFormat:r.outputFormat,outputDictKeys:r.outputDictKeys})}return g}async compile(...e){this.ensureNotDeleted();let t=Bt(e);t.length===1&&t[0].name===`signature_0`&&(t[0].name=`serving_default`),this.compilationPromise=this.compileSignaturesInternal(t),await this.compilationPromise}hasCompiledSignature(...e){if(this.ensureNotDeleted(),this.compiledModels.length===0)return!1;let{cacheKey:t}=this.parseInputs(e,!1);return this.cacheKeyToSignature.has(t)}async run(...e){this.ensureNotDeleted();let t=this.parseInputs(e,!0);this.compilationPromise&&await this.compilationPromise,this.ensureNotDeleted();let n=this.cacheKeyToSignature.get(t.cacheKey);n||=(console.log(`[LiteRT] JIT compiling model for input shape/type '${t.cacheKey}' under the hood...`),this.compilationPromise=this.compileSignaturesInternal([{name:`serving_default`,rawInputs:e}]),await this.compilationPromise,this.cacheKeyToSignature.get(t.cacheKey));let r=await n.compiledModel.run(n.signatureName,t.inputTensors);switch(n.outputFormat){case`single`:return r[0];case`array`:return r;case`dict`:{let e={};return n.outputDictKeys.forEach((t,n)=>{e[t]=r[n]}),e}default:{let e=n.outputFormat;throw Error(`Unhandled output format: ${e}`)}}}delete(){if(!this.deletedInternal){this.deletedInternal=!0;for(let e of this.compiledModels)e.delete();this.compiledModels.length=0,this.cacheKeyToSignature.clear()}}};function Ht(e,t){return m().loadAndCompile(e,t)}var Ut=class{liteRtWasm;defaultEnvironment;objectsToDelete=/* @__PURE__ */ new Set;constructor(e){this.liteRtWasm=e,this.liteRtWasm.setupLogging()}setDefaultEnvironment(e){this.defaultEnvironment=e}getDefaultEnvironment(){if(!this.defaultEnvironment)throw Error(`Default environment is not set.`);return this.defaultEnvironment}setWebGpuDevice(e){let t=this.getDefaultEnvironment();this.setDefaultEnvironment(new b({...t.options,webGpuDevice:e}))}getWebGpuDevice(){return this.getDefaultEnvironment().webGpuDevice}_registerObjectForDeletion(e){this.objectsToDelete.add(e)}_unregisterObjectForDeletion(e){this.objectsToDelete.delete(e)}async loadAndCompile(e,t={}){let n;if(typeof e==`string`||e instanceof URL)n=await Pt(e);else if(e instanceof Uint8Array)n=e;else if(e instanceof ReadableStreamDefaultReader)n=await Ft(e);else throw Error(`Unsupported model type.`);let r=t.environment??this.getDefaultEnvironment(),i=t.accelerator??(r.webGpuDevice?`webgpu`:`wasm`),a=i===`webgpu`;if(a&&!r.webGpuDevice)throw Error(`WebGPU was requested but no WebGPU device is set in the environment.`);let o=F(t,r,this.liteRtWasm.getThreadCount()),s=this.liteRtWasm._malloc(n.byteLength)>>>0;if(s===0)throw Error(`Failed to allocate ${n.byteLength} bytes of Wasm memory for the model.`);this.liteRtWasm.HEAPU8.set(n,s);let c=this.liteRtWasm.loadModel(o.environment.liteRtEnvironment,s,n.byteLength),l=await this.liteRtWasm.compileModel(o.environment.liteRtEnvironment,c,o),u=new N(new P(c,()=>{this.liteRtWasm._free(s)}),l,o,()=>{this.objectsToDelete.delete(u)});if(this.objectsToDelete.add(u),(a||i===`webnn`)&&!u.isFullyAccelerated){if(L())console.warn(`%c[LiteRT]%c Model not fully compiled for ${i}. Partially delegating to WASM execution.`,`background: #FFA000; color: black; font-weight: bold; padding: 2px 5px; border-radius: 3px;`,`font-weight: bold;`);else{console.warn(`%c[LiteRT]%c Model not fully compiled for ${i} on non-JSPI browser. Falling back to WASM execution.`,`background: #D32F2F; color: white; font-weight: bold; padding: 2px 5px; border-radius: 3px;`,`color: #D32F2F; font-weight: bold;`),u.delete();let e={...t,accelerator:`wasm`};return this.loadAndCompile(n,e)}}return u}author(e,t={}){let n=t.environment??this.getDefaultEnvironment(),r=new Vt(e,{...t,environment:n});return this.objectsToDelete.add(r),r}delete(){for(let e of this.objectsToDelete)e.delete()}};function Wt(e){return e}function Gt(e,t){return e?t?(e.endsWith(`/`)?e:e+`/`)+(t.startsWith(`/`)?t.substring(1):t):e:t}var Kt=`litert_wasm_internal.js`,qt=`litert_wasm_compat_internal.js`,Jt=`litert_wasm_threaded_internal.js`,Yt=`litert_wasm_jspi_internal.js`;async function Xt(e,n){let r=Wt(e),i=r.endsWith(`.wasm`)||r.endsWith(`.js`),a=await zt(`relaxedSimd`);if(n?.threads){if(n?.jspi)throw Error(\"The `threads` and `jspi` options are mutually exclusive.\");if(i&&console.warn(`The \\`threads\\` option was specified, but the wasm path ${r} is a full file path. Whether threads are available or not will depend on the loaded file. To allow LiteRT.js to load the threaded wasm file, use a directory path instead of a full file path.`),!a)throw Error(`Threads are only supported with relaxed SIMD, and the current browser does not support relaxed SIMD.`);await B(`threads`)}n?.jspi&&(i&&console.warn(`The \\`jspi\\` option was specified, but the wasm path ${r} is a full file path. Whether JSPI is available or not will depend on the loaded file. To allow LiteRT.js to load the JSPI wasm file, use a directory path instead of a full file path.`),await B(`jspi`));let o=qt;a&&(o=n?.threads?Jt:n?.jspi?Yt:Kt);let s=e;if(r.endsWith(`.wasm`))throw Error(\"Please load the `.js` file corresponding to the `.wasm` file, or load the directory containing it.\");return r.endsWith(`.js`)||(s=Gt(e,o)),t(Ut,s)}function Zt(e,t){if(_())throw Error(`LiteRT is already loading / loaded.`);return v(Xt(e,t).then(async e=>(h(e),e.setDefaultEnvironment(await b.create()),e)).catch(e=>{throw v(void 0),e})),g()}Promise.resolve();async function H(e,t={}){let n=t.environment??e.environment,r=m().liteRtWasm,a=e.liteRtTensorHandle;if(a.bufferType().value!==i.HOST_MEMORY)throw Error(`Source tensor is not in host memory. Cannot copy to host memory.`);let o=a.lock(r.LiteRtTensorBufferLockMode.READ),s;try{s=r.LiteRtTensorHandle.createManaged(n.liteRtEnvironment,r.LiteRtTensorBufferType.HOST_MEMORY,a.tensorType(),a.size());let e=s.lock(r.LiteRtTensorBufferLockMode.WRITE);try{let t=new Uint8Array(r.HEAPU8.buffer,o,a.size());r.HEAPU8.set(t,e)}finally{s.unlock()}}finally{a.unlock()}if(!s)throw Error(`Failed to create destination tensor handle.`);return new w(s,n)}async function U(e,t={}){let n=t.environment??e.environment,r=n.webGpuDevice;if(!r)throw Error(`No WebGPU device is available. Did you forget to pass a destination environment that has a WebGPU device?`);let i=m().liteRtWasm,a=e.liteRtTensorHandle.size()+3&-4,o=r.createBuffer({size:a,usage:GPUBufferUsage.MAP_WRITE|GPUBufferUsage.COPY_SRC,mappedAtCreation:!0}),s=await o.getMappedRange(),c=new Uint8Array(s),l=e.liteRtTensorHandle.lock(i.LiteRtTensorBufferLockMode.READ);try{let t=new Uint8Array(i.HEAPU8.buffer,l,e.liteRtTensorHandle.size());c.set(t)}finally{e.liteRtTensorHandle.unlock()}o.unmap();let u=r.createBuffer({size:a,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST|GPUBufferUsage.STORAGE}),d=r.createCommandEncoder();return d.copyBufferToBuffer(o,0,u,0,a),r.queue.submit([d.finish()]),o.destroy(),new w(u,e.type.layout.dimensions,e.type.dtype,n,()=>{u.destroy()})}async function W(e,t={}){let n=t.environment??e.environment,i=e.environment.webGpuDevice;if(!i)throw Error(`No WebGPU device is available. Does the source tensor have a WebGPU device?`);let a=m().liteRtWasm,o=e.liteRtTensorHandle,s=o.bufferType();if(s!==a.LiteRtTensorBufferType.WEB_GPU_BUFFER_PACKED)throw Error(`Cannot convert a tensor with a non-WebGPU buffer type ${s} to a CPU tensor.`);let c=a.WebGPU.getJsObject(o.getWebGpuBuffer()),l=o.offset(),d=o.tensorType(),f=d.layout(),p=f.numElements(),h=d.elementType().value,g=u(h).typedArrayConstructor;if(f.delete(),d.delete(),g===void 0)throw Error(`DType ${r[h]} is not supported in this environment (missing TypedArray constructor).`);let _=c,v=()=>{};if(!(c.usage&GPUBufferUsage.MAP_READ)){_=i.createBuffer({size:c.size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),v=()=>{_.destroy()};let e=i.createCommandEncoder();e.copyBufferToBuffer(c,0,_,0,c.size),i.queue.submit([e.finish()])}await _.mapAsync(GPUMapMode.READ);let y=new w(new g(_.getMappedRange(),l,p),e.type.layout.dimensions,n);return _.unmap(),v(),y}function G(e){return async(t,n)=>{let r=await e(t,n);return t.delete(),r}}function Qt(){let e=/* @__PURE__ */ new Map([[i.HOST_MEMORY,{copyTo:H,moveTo:G(H)}],[i.WEB_GPU_BUFFER_PACKED,{copyTo:U,moveTo:G(U)}]]);w.copyFunctions.set(i.HOST_MEMORY,e);let t=/* @__PURE__ */ new Map([[i.HOST_MEMORY,{copyTo:W,moveTo:G(W)}]]);w.copyFunctions.set(i.WEB_GPU_BUFFER_PACKED,t)}Qt();let K={min:.25,max:8},$t=e=>e<=.0031308?12.92*e:1.055*e**(1/2.4)-.055;function en({data:e,width:t,height:n},r){let i=r.size/448,a=Math.max(1,Math.min(8,Math.round(i))),o=/* @__PURE__ */ new Float32Array(602112),s=[];for(let c=0;c<448;c++)for(let l=0;l<448;l++){let u=3*(c*448+l),d=0;for(let s=0;s<a;s++){let f=r.y+(c+(s+.5)/a)*i-.5;for(let s=0;s<a;s++){let c=r.x+(l+(s+.5)/a)*i-.5;if(c<-.5||f<-.5||c>t-.5||f>n-.5)continue;d++;let p=Math.min(t-1,Math.max(0,Math.floor(c))),m=Math.min(n-1,Math.max(0,Math.floor(f))),h=Math.min(t-1,p+1),g=Math.min(n-1,m+1),_=Math.max(0,c-p),v=Math.max(0,f-m);for(let n=0;n<3;n++){let r=e[4*(m*t+p)+n]*(1-_)+e[4*(m*t+h)+n]*_,i=e[4*(g*t+p)+n]*(1-_)+e[4*(g*t+h)+n]*_;o[u+n]+=r*(1-v)+i*v}}}if(d!==0){for(let e=0;e<3;e++)o[u+e]/=a*a;l%4==0&&c%4==0&&s.push(.2126*o[u]+.7152*o[u+1]+.0722*o[u+2])}}s.sort((e,t)=>e-t);let c=s[Math.floor(.99*(s.length-1))]??0,l=c>0?Math.min(K.max,Math.max(K.min,.8/c)):1;return Uint8Array.from(o,e=>Math.round(255*$t(Math.min(1,Math.max(0,e*l)))))}let q={leftEye:{start:0,count:8},leftIris:{start:8,count:2},rightEye:{start:10,count:8},rightIris:{start:18,count:2},nose:{start:20,count:4},opening:{start:24,count:8},lips:{start:32,count:4},outline:{start:36,count:10}};Object.keys(q),q.nose.start+1,q.nose.start,q.outline.start+4,q.outline.start+9;let tn=[546,544,542,554,557,552,549,548],nn=[186,183,171,173,175,177,178,181],rn=[647,648,649,650,651,652,653,654],an=[291,292,293,294,295,296,297,298],on=[4,1,521,150],sn=[668,666,311,313,315,318,320,671],cn=[510,128,135,137],ln=[467,524,478,480,107,105,104,87,85,78];function un(e){let t=[],n=n=>n.forEach(n=>t.push(e[2*n],e[2*n+1])),r=n=>{let r=n.reduce((t,n)=>t+e[2*n],0)/n.length,i=n.reduce((t,n)=>t+e[2*n+1],0)/n.length,a=n.reduce((t,n)=>t+Math.hypot(e[2*n]-r,e[2*n+1]-i),0)/n.length;t.push(r,i,r+a,i)};if(n(tn),r(rn),n(nn),r(an),n(on),n(sn),n(cn),n(ln),t.length!==92)throw Error(`a face has ${t.length/2} points, not 46`);return t}let dn=[1,2],fn=[4];function J(e,t){let n=Math.min(e.x1,t.x1)-Math.max(e.x0,t.x0),r=Math.min(e.y1,t.y1)-Math.max(e.y0,t.y0);if(n<=0||r<=0)return 0;let i=e=>(e.x1-e.x0)*(e.y1-e.y0);return n*r/(i(e)+i(t)-n*r)}function pn(e,t=1.2){let n=t*Math.max(e.x1-e.x0,e.y1-e.y0);return{x:(e.x0+e.x1-n)/2,y:(e.y0+e.y1-n)/2,size:n}}async function mn(e,t,n){let{points:r,variances:i}=await e(en(t,n)),a=n.size/448,o=/* @__PURE__ */ new Float64Array(1458),s={x0:1/0,y0:1/0,x1:-1/0,y1:-1/0},c=0;for(let e=0;e<729;e++){let l=n.x+r[2*e]*a,u=n.y+r[2*e+1]*a;o[2*e]=l/t.width,o[2*e+1]=u/t.height,s.x0=Math.min(s.x0,l),s.x1=Math.max(s.x1,l),s.y0=Math.min(s.y0,u),s.y1=Math.max(s.y1,u),c+=Math.sqrt(i[e])*a}let l=Math.max(s.x1-s.x0,s.y1-s.y0);return!(l>=8)||!Number.isFinite(c)?null:{points:un(o),doubt:c/729/l,head:s}}async function Y(e,t,n,r=()=>!0){let i=null,a=n;for(let n=0;n<3;n++){let n=await mn(e,t,a);if(!n||i===null&&!r(n))return null;let o=i!==null&&J(i.head,n.head)>=.95;if(i=n,o)break;a=pn(n.head)}return i&&i.doubt<=.012?i:null}function X(e,t,n){let r=Math.max(e,t);return n.flatMap(n=>{let i=r/n,a=e=>{if(e<=i)return[(e-i)/2];let t=Math.ceil((e-i)/(i/2))+1;return Array.from({length:t},(n,r)=>(e-i)*r/(t-1))};return a(t).flatMap(t=>a(e).map(e=>({x:e,y:t,size:i})))})}async function hn(e,t,n,r){let i=Math.max(t.width,t.height),a=X(t.width,t.height,dn),o=X(t.width,t.height,fn),s=a.length+o.length,c=[],l=({head:e})=>{let[t,n]=[(e.x0+e.x1)/2,(e.y0+e.y1)/2];return c.every(e=>t<e.head.x0||t>e.head.x1||n<e.head.y0||n>e.head.y1)},u=async(n,i,a)=>{for(let[o,u]of n.entries()){let n=await Y(e,t,u,e=>e.doubt<=a&&l(e));n&&c.push(n),r?.((i+o+1)/s)}};await u(a,0,1/0),c.some(({head:e})=>Math.max(e.x1-e.x0,e.y1-e.y0)>.3*i)||await u(o,a.length,.1);let d=[];for(let e of c.sort((e,t)=>e.doubt-t.doubt))d.length<n&&d.every(t=>J(t.head,e.head)<.4)&&d.push(e);return d}let Z=e=>postMessage(e),Q=e=>e instanceof Error?e.message:String(e),$=null;async function gn(e){let t=new URL(`.`,e.runtimeUrl).href;Object.assign(self,{Module:{locateFile:e=>t+e,print:()=>{},printErr:()=>{}}}),Object.defineProperty(navigator,\"gpu\",{value:{requestAdapter:async()=>null}}),await Zt(e.runtimeUrl),$=await Ht(new Uint8Array(e.model),{accelerator:`wasm`})}let _n=async e=>{if(!$)throw Error(`the model isn't loaded`);let t=new w(e,[1,448,448,3]),n=await $.run({image:t});try{return{points:Float32Array.from(n.landmarks_pixel.toTypedArray()),variances:Float32Array.from(n.landmarks_variances.toTypedArray())}}finally{t.delete();for(let e of Object.values(n))e.delete()}};async function vn({id:e,frame:t,square:n,max:r}){let i=n?[await Y(_n,t,n)].filter(e=>e!==null):await hn(_n,t,r,t=>Z({kind:`progress`,id:e,share:t}));Z({kind:`faces`,id:e,faces:i.map(e=>e.points)})}onmessage=({data:e})=>{e.kind===`init`?gn(e).then(()=>Z({kind:`ready`}),e=>Z({kind:`error`,message:Q(e)})):vn(e).catch(t=>Z({kind:`error`,id:e.id,message:Q(t)}))}})();\n//# sourceMappingURL=landmark-worker-Dc4M_ATC.js.map", xe = typeof self < "u" && self.Blob && new Blob(["(self.URL || self.webkitURL).revokeObjectURL(self.location.href);", be], { type: "text/javascript;charset=utf-8" });
function Se(e) {
	let t;
	try {
		if (t = xe && (self.URL || self.webkitURL).createObjectURL(xe), !t) throw "";
		let n = new Worker(t, { name: e?.name });
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(be), { name: e?.name });
	}
}
//#endregion
//#region src/model/engine.ts
var Ce = {
	startMs: 6e4,
	answerMs: 6e4,
	idleMs: 6e4
}, U = (e, t) => Error(R.i18n.t(e, t)), we = class {
	options;
	worker = null;
	queue = Promise.resolve();
	idle = null;
	next = 1;
	ended = !1;
	open;
	times;
	constructor(e) {
		this.options = e, this.open = e.open ?? (() => new Se({ name: "Portrait Tools face points" })), this.times = e.times ?? Ce;
	}
	ask(e, t, n, r, i, a) {
		return new Promise((o, s) => {
			let c, l = (e) => {
				clearTimeout(c), a?.removeEventListener("abort", d), e();
			}, u = (e) => l(() => {
				this.stop(), s(e);
			}), d = () => u(new DOMException("aborted", "AbortError")), f = () => {
				c = setTimeout(() => u(U("Finding the face took too long and was stopped.")), r);
			};
			a?.addEventListener("abort", d), f(), e.onmessage = ({ data: e }) => {
				if (clearTimeout(c), e.kind === "error") {
					u(U("The face model stopped: {reason}", { reason: e.message }));
					return;
				}
				let t = i(e);
				t ? l(() => o(t.done)) : f();
			}, e.onerror = (e) => u(U("The face model stopped: {reason}", { reason: e.message || R.i18n.t("unknown error") })), e.postMessage(t, n);
		});
	}
	async ready(e) {
		if (this.worker) return this.worker;
		let t = await this.options.loadModel();
		if (e?.throwIfAborted(), this.ended) throw U("The face model was stopped.");
		let n = this.open();
		this.worker = n;
		let r = R.assetUrl("dist/litert/litert_wasm_internal.js");
		return await this.ask(n, {
			kind: "init",
			runtimeUrl: r,
			model: t
		}, [t], this.times.startMs, (e) => e.kind === "ready" ? { done: !0 } : null, e), n;
	}
	find(e, { onProgress: t, signal: n } = {}) {
		let r = this.queue.then(async () => {
			n?.throwIfAborted(), this.idle && clearTimeout(this.idle);
			try {
				let r = await this.ready(n), i = this.next++;
				return await this.ask(r, {
					kind: "find",
					id: i,
					...e
				}, [e.frame.data.buffer], this.times.answerMs, (e) => (e.kind === "progress" && e.id === i && t?.(e.share), e.kind === "faces" && e.id === i ? { done: e.faces } : null), n);
			} finally {
				this.idle = setTimeout(() => this.stop(), this.times.idleMs);
			}
		});
		return this.queue = r.catch(() => void 0), r;
	}
	stop() {
		this.worker?.terminate(), this.worker = null;
	}
	dispose() {
		this.ended = !0, this.idle && clearTimeout(this.idle), this.stop();
	}
}, Te = {
	name: "glr_head_small_v4_0.tflite",
	url: "https://huggingface.co/google/glr-v4/resolve/e7139c988ea7c1c6f0fc481fc0a5d7198f0f217a/v4_0/tflite/glr_head_small/model.tflite",
	sha256: "3bc19356b095dd4973e9781c771eb0838787f7dc5c3e1544b56c7670d01cb174",
	bytes: 33359088
}, Ee = 1.2;
function De(e, t) {
	let n = Math.min(e.x1, t.x1) - Math.max(e.x0, t.x0), r = Math.min(e.y1, t.y1) - Math.max(e.y0, t.y0);
	if (n <= 0 || r <= 0) return 0;
	let i = (e) => (e.x1 - e.x0) * (e.y1 - e.y0);
	return n * r / (i(e) + i(t) - n * r);
}
function Oe(e, t = Ee) {
	let n = t * Math.max(e.x1 - e.x0, e.y1 - e.y0);
	return {
		x: (e.x0 + e.x1 - n) / 2,
		y: (e.y0 + e.y1 - n) / 2,
		size: n
	};
}
//#endregion
//#region src/faces.ts
var ke = 2048, Ae = 1.6, je = .3, Me = (e, t) => {
	let [n, r] = [(t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2];
	return n > e.x0 && n < e.x1 && r > e.y0 && r < e.y1;
}, W = null, G = null, K = null;
function Ne() {
	let e = R.network.cachedFile(Te);
	W = e, G = new we({ loadModel: () => e.load() });
}
function Pe() {
	K?.abort(), K = null, G?.dispose(), G = null, W = null;
}
function Fe() {
	K?.abort();
}
var q = () => R.stores.useDevelopStore.getState(), Ie = (e) => e instanceof Error ? e.message : String(e);
async function Le() {
	let e = await R.develop.captureFloatFrame(q().params, {
		point: "mask",
		maxEdge: ke
	});
	if (!e) throw Error(R.i18n.t("The photo couldn't be read. Try again once it has finished loading."));
	return {
		data: e.data,
		width: e.width,
		height: e.height
	};
}
async function Re(e) {
	if (K) return;
	let t = new AbortController();
	K = t, z().setState({
		work: {
			kind: "find",
			share: 0
		},
		error: null
	});
	try {
		await e(t.signal);
	} catch (e) {
		t.signal.aborted || z().setState({ error: Ie(e) });
	} finally {
		K === t && (K = null), z().setState({ work: null });
	}
}
function ze() {
	return Re(async (e) => {
		let [t, n] = [W, G];
		if (!t || !n) return;
		let r = q().photoId;
		await t.status() !== "ready" && (z().setState({ work: {
			kind: "download",
			share: 0
		} }), await t.download({
			signal: e,
			onProgress: (e) => z().setState({ work: {
				kind: "download",
				share: e / Te.bytes
			} })
		}), z().setState({ work: {
			kind: "find",
			share: 0
		} }));
		let i = await Le(), a = await n.find({
			frame: i,
			max: 8
		}, {
			signal: e,
			onProgress: (e) => z().setState({ work: {
				kind: "find",
				share: e
			} })
		});
		if (e.aborted || q().photoId !== r) return;
		let o = V().map((e) => c(e.points)), s = a.filter((e) => o.every((t) => De(t, c(e)) < je)).map((e) => ({
			points: e,
			settings: { ...y }
		})), { t: l } = R.i18n;
		if (a.length === 0) {
			R.ui.notify({
				message: l("No face found. Draw a box round a face with Place by Hand."),
				tone: "info"
			});
			return;
		}
		let u = _e(s);
		u > 0 ? H("Find Faces", `${u} ${u === 1 ? "face" : "faces"}`) : R.ui.notify({
			message: l("Every face found has its points already."),
			tone: "info"
		});
	});
}
async function Be(e) {
	let t = {
		points: f(e).map((e) => Math.round(e * 1e6) / 1e6),
		settings: { ...y }
	};
	if (_e([t]) === 0) {
		R.ui.notify({
			message: R.i18n.t("A photo holds {max} faces.", { max: 8 }),
			tone: "info"
		});
		return;
	}
	let [n, r] = [W, G], i = q().photoId, a = (e) => e.points.every((e, n) => e === t.points[n]);
	await (n && r && await n.status() === "ready" ? Re(async (t) => {
		let n = await Le(), { width: o, height: s } = n, l = {
			x0: e.x0 * o,
			y0: e.y0 * s,
			x1: e.x1 * o,
			y1: e.y1 * s
		}, [u] = await r.find({
			frame: n,
			square: Oe(l, Ae),
			max: 1
		}, { signal: t });
		if (u && q().photoId === i && Me(e, c(u))) {
			let e = V().findIndex(a);
			e >= 0 && he(e, { points: u });
		}
	}) : void 0), q().photoId === i && H("Add Face");
}
//#endregion
//#region src/Overlay.tsx
var J = ({ start: e, count: t }) => Array.from({ length: t }, (t, n) => e + n), { leftEye: Ve, leftIris: He, rightEye: Ue, rightIris: We, nose: Ge, opening: Y, lips: X, outline: Ke } = e, [qe, Je, Ye, Xe] = J(Ge), Ze = /* @__PURE__ */ new Map([[Y.start, X.start], [Y.start + 4, X.start + 2]]), Qe = [
	{
		id: "face",
		shapes: [{
			start: 0,
			count: i + 1
		}],
		lines: [J(Ke)],
		dots: J(Ke),
		history: "Move Face"
	},
	{
		id: "nose",
		shapes: [Ge],
		lines: [[
			qe,
			Ye,
			Je,
			Xe
		]],
		dots: J(Ge),
		history: "Move Nose"
	},
	{
		id: "mouth",
		shapes: [Y, X],
		lines: [J(X), J(Y)],
		dots: [
			...J(Y),
			X.start + 1,
			X.start + 3
		],
		history: "Move Mouth"
	},
	{
		id: "leftEye",
		shapes: [Ve, He],
		lines: [J(Ve)],
		dots: J(Ve),
		history: "Move Eye"
	},
	{
		id: "rightEye",
		shapes: [Ue, We],
		lines: [J(Ue)],
		dots: J(Ue),
		history: "Move Eye"
	}
], $e = 9, et = 24;
function tt(e, t) {
	let { selected: n } = z().getState();
	return e !== "mask.delete" || !V()[n] ? !1 : (t && ve(n), !0);
}
var nt = {
	overlay: it,
	zoomable: !0,
	onAction: (e) => tt(e, !0),
	wants: (e) => tt(e, !1)
};
function rt(e, t, n, r) {
	let i = (t, i) => u(i, t, {
		x: a(e, t).x + n,
		y: a(e, t).y + r
	}), o = i(t, e), s = Ze.get(t);
	return s === void 0 ? o : i(s, o);
}
function it() {
	let { toScreen: e, toImage: t } = R.develop.useDevelopOverlay();
	R.stores.useDevelopStore((e) => e.paramBag);
	let n = R.stores.useDevelopStore((e) => e.photoId), r = z()((e) => e.selected), o = L.useRef(null), s = L.useRef(null), [c, d] = L.useState(null), f = R.i18n.useT(), p = () => {
		let e = s.current;
		return s.current = null, d(null), e?.kind === "points" && e.moved && H(e.history, `Face ${e.index + 1}`), e;
	};
	L.useEffect(() => () => void p(), [n]);
	let m = fe();
	if (!e || !t || !n || m === null) return null;
	let h = V(), g = se(h, m), _ = (e) => {
		if (!o.current) return null;
		let n = R.develop.framePoint(o.current, e.clientX, e.clientY);
		return {
			screen: n,
			uv: t(n.x, n.y)
		};
	}, v = (e, t) => {
		e.preventDefault(), e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId), s.current = t;
	}, ee = (e) => {
		let t = _(e);
		if (e.button !== 0 || !t || t.uv.x < 0 || t.uv.x > 1 || t.uv.y < 0 || t.uv.y > 1) return;
		let n = k(t.uv, g, m);
		v(e, {
			kind: "box",
			pointerId: e.pointerId,
			from: n,
			to: n,
			start: t.screen,
			end: t.screen
		});
	}, y = (e, t, n) => (r) => {
		let i = _(r);
		r.button === 0 && i && (z().setState({ selected: e }), v(r, {
			kind: "points",
			pointerId: r.pointerId,
			from: k(i.uv, g, m),
			index: e,
			moves: g,
			points: h[e].points,
			change: n,
			history: t,
			moved: !1
		}));
	}, b = (e) => {
		let t = s.current;
		if (!t || t.pointerId !== e.pointerId || e.buttons === 0) return;
		let n = _(e);
		if (!n) return;
		if (t.kind === "box") {
			t.to = k({
				x: Math.min(1, Math.max(0, n.uv.x)),
				y: Math.min(1, Math.max(0, n.uv.y))
			}, g, m), t.end = n.screen, d({
				from: t.start,
				to: t.end
			});
			return;
		}
		let r = k(n.uv, t.moves, m);
		(r.x !== t.from.x || r.y !== t.from.y) && (t.moved = !0, he(t.index, { points: t.change(t.points, r.x - t.from.x, r.y - t.from.y, r) }));
	}, x = (e) => {
		if (s.current?.pointerId !== e.pointerId) return;
		e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId);
		let t = p();
		t?.kind !== "box" || e.type !== "pointerup" || Math.min(Math.abs(t.end.x - t.start.x), Math.abs(t.end.y - t.start.y)) < et || Be({
			x0: Math.min(t.from.x, t.to.x),
			y0: Math.min(t.from.y, t.to.y),
			x1: Math.max(t.from.x, t.to.x),
			y1: Math.max(t.from.y, t.to.y)
		});
	}, S = {
		onPointerMove: b,
		onPointerUp: x,
		onPointerCancel: x
	}, { HandleDot: C, HandleRing: w, HandleShape: te, HandleLabel: T } = R.develop, E = (t) => {
		let n = A(t, g, m);
		return e(n.x, n.y);
	}, D = {
		leftEye: f("Drag to move the eye"),
		rightEye: f("Drag to move the eye"),
		nose: f("Drag to move the nose"),
		mouth: f("Drag to move the mouth"),
		face: f("Drag to move the whole face")
	}, O = (e, t, { start: n }, r) => {
		let [i, o] = [a(t, n), a(t, n + 1)], [s, c] = [E(i), E(o)], d = Math.hypot(c.x - s.x, c.y - s.y);
		return d < $e ? null : /* @__PURE__ */ L.createElement(L.Fragment, { key: n }, /* @__PURE__ */ L.createElement(w, {
			"data-pt-ring": n,
			at: s,
			radius: d,
			selected: !0,
			title: f("Drag to fit the ring to the iris"),
			onPointerDown: y(e, r, (e, t, r, a) => {
				let o = Math.hypot((a.x - i.x) * m, a.y - i.y) / m;
				return u(e, n + 1, {
					x: i.x + o,
					y: i.y
				});
			}),
			...S
		}), /* @__PURE__ */ L.createElement(C, {
			"data-pt-point": n,
			at: s,
			title: f("Drag to move the iris"),
			onPointerDown: y(e, r, (e, t, r) => l(e, {
				start: n,
				count: 2
			}, t, r)),
			...S
		}));
	}, j = (e, t, n) => {
		let i = e === r;
		if (!i && n.id !== "face") return null;
		let o = n.lines.map((e) => e.map((e) => E(a(t, e)))), s = o[0].map((e) => e.x), c = (Math.max(...s) - Math.min(...s)) / n.lines[0].length >= $e, u = y(e, n.history, (e, t, r) => n.shapes.reduce((e, n) => l(e, n, t, r), [...e]));
		return /* @__PURE__ */ L.createElement(L.Fragment, { key: n.id }, o.map((t, r) => /* @__PURE__ */ L.createElement(te, {
			key: r,
			"data-pt-line": `${e}:${n.id}`,
			points: t,
			closed: !0,
			selected: i,
			title: D[n.id],
			onPointerDown: u,
			...S
		})), i && c && n.dots.map((n) => /* @__PURE__ */ L.createElement(C, {
			key: n,
			"data-pt-point": n,
			at: E(a(t, n)),
			title: f("Drag to move the point"),
			onPointerDown: y(e, "Move Point", (e, t, r) => rt(e, n, t, r)),
			...S
		})));
	};
	return /* @__PURE__ */ L.createElement("div", {
		ref: o,
		style: {
			position: "absolute",
			inset: 0,
			overflow: "hidden"
		}
	}, /* @__PURE__ */ L.createElement("div", {
		"data-pt-surface": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: R.cursors.resolve("crosshair"),
			touchAction: "none"
		},
		onPointerDown: ee,
		...S
	}), /* @__PURE__ */ L.createElement("svg", {
		width: "100%",
		height: "100%",
		style: {
			position: "absolute",
			inset: 0,
			overflow: "visible",
			pointerEvents: "none"
		}
	}, h.map(({ points: e }, t) => /* @__PURE__ */ L.createElement(L.Fragment, { key: t }, Qe.map((n) => j(t, e, n)), t === r && [O(t, e, He, "Move Iris"), O(t, e, We, "Move Iris")], h.length > 1 && /* @__PURE__ */ L.createElement(T, {
		at: E(a(e, i)),
		text: String(t + 1)
	}))), c && /* @__PURE__ */ L.createElement(te, {
		points: [
			c.from,
			{
				x: c.to.x,
				y: c.from.y
			},
			c.to,
			{
				x: c.from.x,
				y: c.to.y
			}
		],
		closed: !0,
		dashed: !0,
		selected: !0
	})));
}
//#endregion
//#region src/Panel.tsx
function at() {
	let { Slider: e } = R.components, { Button: t, Callout: n, ProgressBar: r, Row: i, Section: a, Stack: o, Text: s } = R.ui;
	R.stores.useDevelopStore((e) => e.paramBag);
	let c = R.stores.useDevelopStore((e) => e.photoId), { selected: l, work: u, error: d } = z()(), f = R.develop.useCanvasToolHeld(), p = R.i18n.useT(), m = V(), h = m[l];
	L.useEffect(() => (z().setState((e) => ({ panels: e.panels + 1 })), () => z().setState((e) => ({ panels: e.panels - 1 }))), []);
	let g = (t) => /* @__PURE__ */ L.createElement(e, {
		key: t.key,
		label: p(t.label),
		title: p(t.tip),
		value: h?.settings[t.key] ?? 0,
		min: t.min,
		max: 100,
		step: 1,
		defaultValue: 0,
		onChange: (e) => ge(z().getState().selected, t, e),
		onCommit: () => {
			let e = z().getState().selected;
			H(t.history, `Face ${e + 1} · ${V()[e]?.settings[t.key] ?? 0}`);
		}
	}), _ = u?.kind === "download" ? p("Downloading the face model") : p("Finding faces");
	return /* @__PURE__ */ L.createElement(o, {
		gap: 6,
		style: { padding: 12 }
	}, /* @__PURE__ */ L.createElement(i, {
		gap: 4,
		wrap: !0
	}, /* @__PURE__ */ L.createElement(t, {
		size: "sm",
		disabled: !c || u !== null || m.length >= 8,
		title: p("Finds the faces in the photo and places their points. The first time, this downloads the face model (33 MB) and keeps it. Photos are read on this computer."),
		onClick: () => void ze()
	}, p("Find Faces")), /* @__PURE__ */ L.createElement(t, {
		size: "sm",
		active: f,
		disabled: !c,
		title: p(f ? "Stop editing points on the photo (Esc)" : "Show the faces' points on the photo. Drag a point, or a whole eye, nose or mouth by its line. Draw a box round a face, from the forehead to the chin, to add it"),
		onClick: () => R.develop.setCanvasTool(f ? null : nt)
	}, f ? p("Done") : m.length > 0 ? p("Edit Points") : p("Place by Hand")), /* @__PURE__ */ L.createElement(t, {
		size: "sm",
		variant: "ghost",
		disabled: !h,
		title: p("Take the chosen face's points and changes off the photo"),
		onClick: () => ve(l)
	}, p("Delete"))), u && /* @__PURE__ */ L.createElement(o, { gap: 4 }, /* @__PURE__ */ L.createElement(r, {
		value: u.share,
		label: _
	}), /* @__PURE__ */ L.createElement(i, { gap: 4 }, /* @__PURE__ */ L.createElement(s, { tone: "muted" }, _), /* @__PURE__ */ L.createElement(t, {
		size: "sm",
		variant: "ghost",
		onClick: Fe
	}, p("Cancel")))), d !== null && /* @__PURE__ */ L.createElement(n, {
		tone: "error",
		role: "alert"
	}, d), m.length > 1 && /* @__PURE__ */ L.createElement(i, {
		gap: 4,
		wrap: !0
	}, m.map((e, n) => /* @__PURE__ */ L.createElement(t, {
		key: n,
		size: "sm",
		active: n === l,
		"aria-label": p("Face {number}", { number: n + 1 }),
		title: p("Change this face. Faces are numbered from the left of the photo"),
		onClick: () => z().setState({ selected: n })
	}, n + 1))), h && ee.map((e) => /* @__PURE__ */ L.createElement(a, {
		key: e,
		title: p(e)
	}, /* @__PURE__ */ L.createElement(o, { gap: 2 }, v.filter((t) => t.group === e).map(g)))));
}
//#endregion
//#region src/retouch.ts
var Z = {
	irises: {
		stops: 1,
		colour: .2
	},
	whites: {
		stops: .5,
		colour: -.7
	},
	teeth: {
		stops: .35,
		colour: -.68
	}
}, ot = {
	tooth: 0,
	lip: .2
}, st = {
	from: .25,
	to: 1.6
}, Q = (e) => {
	let t = e.toFixed(10).replace(/0+$/, "");
	return t.endsWith(".") ? `${t}0` : t;
}, ct = `if (ptMoves > 0.0) {
  vec2 ptScale = vec2(uImageAspect, 1.0);
  vec2 ptP = srcUv * ptScale;
  bool ptMoved = false;
  for (int i = 0; i < ${j}; i++) {
    if (float(i) >= ptMoves) break;
    vec4 ptPlace = ptPlaces[i];
    vec2 ptAxis = ptAxes[i];
    vec2 ptD = ptP - ptPlace.xy * ptScale;
    vec2 ptLocal = vec2(dot(ptD, ptAxis), dot(ptD, vec2(-ptAxis.y, ptAxis.x)));
    vec2 ptQ = ptLocal / ptPlace.zw;
    float ptFade = 1.0 - dot(ptQ, ptQ);
    if (ptFade <= 0.0) continue;
    vec4 ptPush = ptPushes[i];
    vec2 ptBy = ptFade * ptFade * ptFade * vec2(ptPush.x * ptLocal.x, ptPush.y * ptLocal.y + ptPush.z + ptPush.w * ptQ.x * ptQ.x);
    ptP += ptBy.x * ptAxis + ptBy.y * vec2(-ptAxis.y, ptAxis.x);
    ptMoved = true;
  }
  if (ptMoved) {
    bool ptOnPhoto = all(greaterThanEqual(srcUv, vec2(0.0))) && all(lessThanEqual(srcUv, vec2(1.0)));
    srcUv = ptP / ptScale;
    if (ptOnPhoto) srcUv = clamp(srcUv, 0.0, 1.0);
  }
}`, lt = `
void ptEdge(vec2 ptP, vec2 ptA, vec2 ptB, inout float ptNear, inout bool ptIn) {
  vec2 ptE = ptB - ptA;
  vec2 ptW = ptP - ptA;
  vec2 ptOff = ptW - ptE * clamp(dot(ptW, ptE) / max(dot(ptE, ptE), 1e-12), 0.0, 1.0);
  ptNear = min(ptNear, dot(ptOff, ptOff));
  if ((ptA.y > ptP.y) != (ptB.y > ptP.y) && ptP.x < ptE.x * (ptP.y - ptA.y) / ptE.y + ptA.x) ptIn = !ptIn;
}
float ptInside(vec2 ptP, vec4 ptA, vec4 ptB, vec4 ptC, vec4 ptD) {
  vec4 ptS = vec4(uImageAspect, 1.0, uImageAspect, 1.0);
  ptA *= ptS;
  ptB *= ptS;
  ptC *= ptS;
  ptD *= ptS;
  float ptNear = 1e6;
  bool ptIn = false;
  ptEdge(ptP, ptA.xy, ptD.zw, ptNear, ptIn);
  ptEdge(ptP, ptA.zw, ptA.xy, ptNear, ptIn);
  ptEdge(ptP, ptB.xy, ptA.zw, ptNear, ptIn);
  ptEdge(ptP, ptB.zw, ptB.xy, ptNear, ptIn);
  ptEdge(ptP, ptC.xy, ptB.zw, ptNear, ptIn);
  ptEdge(ptP, ptC.zw, ptC.xy, ptNear, ptIn);
  ptEdge(ptP, ptD.xy, ptC.zw, ptNear, ptIn);
  ptEdge(ptP, ptD.zw, ptD.xy, ptNear, ptIn);
  return ptIn ? sqrt(ptNear) : -sqrt(ptNear);
}
vec3 ptRetouch(vec3 ptC, vec3 ptReach) {
  vec3 ptLms = vec3(
    dot(ptC, vec3(0.4122214708, 0.5363325363, 0.0514459929)),
    dot(ptC, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
    dot(ptC, vec3(0.0883024619, 0.2817188376, 0.6299787005)));
  ptLms = sign(ptLms) * pow(abs(ptLms), vec3(0.3333333333));
  vec3 ptLab = vec3(
    dot(ptLms, vec3(0.2104542553, 0.793617785, -0.0040720468)),
    dot(ptLms, vec3(1.9779984951, -2.428592205, 0.4505937099)),
    dot(ptLms, vec3(0.0259040371, 0.7827717662, -0.808675766)));
  float ptRed = ptLab.x > 0.0001 ? ptLab.y / ptLab.x : 0.0;
  ptReach.z *= 1.0 - smoothstep(${Q(ot.tooth)}, ${Q(ot.lip)}, ptRed);
  float ptEase = 1.0 - smoothstep(${Q(st.from)}, ${Q(st.to)}, dot(ptC, vec3(0.2126729, 0.7151522, 0.072175)));
  float ptStops = dot(ptReach, vec3(${Q(Z.irises.stops)}, ${Q(Z.whites.stops)}, ${Q(Z.teeth.stops)})) * ptEase;
  ptLab.yz *= 1.0 + dot(ptReach, vec3(${Q(Z.irises.colour)}, ${Q(Z.whites.colour)}, ${Q(Z.teeth.colour)}));
  ptLms = vec3(
    dot(ptLab, vec3(1.0, 0.3963377774, 0.2158037573)),
    dot(ptLab, vec3(1.0, -0.1055613458, -0.0638541728)),
    dot(ptLab, vec3(1.0, -0.0894841775, -1.291485548)));
  ptLms = ptLms * ptLms * ptLms;
  return exp2(ptStops) * vec3(
    dot(ptLms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(ptLms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(ptLms, vec3(-0.0041960863, -0.7034186147, 1.707614701)));
}
`, ut = `if (ptFaces > 0.0) {
  vec2 ptScale = vec2(uImageAspect, 1.0);
  vec2 ptP = srcUv * ptScale;
  vec3 ptReach = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    if (float(i) >= ptFaces) break;
    vec4 ptAmount = ptAmounts[i];
    if (ptAmount.x + ptAmount.y > 0.0) {
      for (int e = 2 * i; e < 2 * i + 2; e++) {
        vec4 ptEye = ptEyes[e];
        if (distance(ptP, ptEye.xy * ptScale) >= ptEye.z) continue;
        vec4 ptIris = ptIrises[e];
        float ptOpen = smoothstep(-ptIris.w, ptIris.w, ptInside(ptP, ptLids[4 * e], ptLids[4 * e + 1], ptLids[4 * e + 2], ptLids[4 * e + 3]));
        float ptIn = 1.0 - smoothstep(${Q(p.iris.from)} * ptIris.z, ${Q(p.iris.to)} * ptIris.z, distance(ptP, ptIris.xy * ptScale));
        ptReach.xy = max(ptReach.xy, ptOpen * vec2(ptIn, 1.0 - ptIn) * ptAmount.xy);
      }
    }
    vec4 ptMouth = ptMouths[i];
    if (ptAmount.z > 0.0 && distance(ptP, ptMouth.xy * ptScale) < ptMouth.z) {
      ptReach.z = max(ptReach.z, ptAmount.z * smoothstep(-ptMouth.w, ptMouth.w, ptInside(ptP, ptOpenings[4 * i], ptOpenings[4 * i + 1], ptOpenings[4 * i + 2], ptOpenings[4 * i + 3])));
    }
  }
  if (ptReach.x + ptReach.y + ptReach.z > 0.0) lin = ptRetouch(lin, ptReach);
}`, dt = (e) => Array(e).fill(0), $ = (e, t, n, r) => ({
	key: e,
	glslType: t,
	length: n,
	default: dt(n * (t === "vec4" ? 4 : 2)),
	label: r
});
function ft() {
	return {
		id: g,
		name: "Portrait Tools: shape",
		phase: "geometry",
		priority: 60,
		presetScope: "per-image",
		uniforms: [
			{
				key: N.count,
				glslType: "float",
				default: 0,
				label: "Moves"
			},
			$(N.places, "vec4", j, "Places"),
			$(N.pushes, "vec4", j, "Pushes"),
			$(N.axes, "vec2", j, "Tilts")
		],
		glsl: ct
	};
}
function pt() {
	return {
		id: h,
		name: "Portrait Tools: eyes and teeth",
		phase: "scene-linear",
		priority: 2,
		presetScope: "per-image",
		dataKeys: ["faces"],
		dormantWhen: { [M.count]: 0 },
		uniforms: [
			{
				key: M.count,
				glslType: "float",
				default: 0,
				label: "Faces"
			},
			$(M.lids, "vec4", F.lids, "Eyelids"),
			$(M.irises, "vec4", F.irises, "Irises"),
			$(M.eyes, "vec4", F.eyes, "Eyes"),
			$(M.openings, "vec4", F.openings, "Mouths"),
			$(M.mouths, "vec4", F.mouths, "Mouth places"),
			$(M.amounts, "vec4", F.amounts, "Amounts")
		],
		helpers: lt,
		glsl: ut
	};
}
//#endregion
//#region src/index.tsx
var mt = null, ht = [];
function gt(e) {
	le(e), de(), mt = e, e.registerProcessingStage(ft()), e.registerProcessingStage(pt()), Ne(), e.registerPanel({
		id: _,
		title: "Portrait Tools",
		component: at,
		defaultDock: {
			module: "develop",
			direction: "right",
			width: 268
		},
		modules: ["develop"],
		onReset: ye,
		ownsBag: [`${h}.`, `${g}.`]
	});
	let { useDevelopStore: t } = e.stores;
	ht = [z().subscribe((t, n) => {
		t.panels === 0 && n.panels > 0 && e.develop.setCanvasTool(null);
	}), t.subscribe((e, t) => {
		if (e.photoId !== t.photoId) Fe(), z().setState({
			selected: 0,
			error: null
		});
		else if (e.paramBag !== t.paramBag) {
			let e = Math.max(0, V().length - 1);
			z().getState().selected > e && z().setState({ selected: e });
		}
	})];
}
function _t() {
	let e = mt;
	if (e) {
		mt = null;
		try {
			for (let e of ht) e();
			ht = [], Pe(), e.develop.setCanvasTool(null), e.unregisterProcessingStage(g), e.unregisterProcessingStage(h);
		} catch (e) {
			console.warn("[portrait-tools] deactivate failed:", e);
		}
	}
}
//#endregion
export { m as EXT_ID, _ as PANEL_ID, gt as activate, _t as deactivate };

//# sourceMappingURL=index.js.map