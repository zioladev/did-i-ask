var dt=()=>{};var pt=function(e){let t=[],n=0;for(let s=0;s<e.length;s++){let r=e.charCodeAt(s);r<128?t[n++]=r:r<2048?(t[n++]=r>>6|192,t[n++]=r&63|128):(r&64512)===55296&&s+1<e.length&&(e.charCodeAt(s+1)&64512)===56320?(r=65536+((r&1023)<<10)+(e.charCodeAt(++s)&1023),t[n++]=r>>18|240,t[n++]=r>>12&63|128,t[n++]=r>>6&63|128,t[n++]=r&63|128):(t[n++]=r>>12|224,t[n++]=r>>6&63|128,t[n++]=r&63|128)}return t},wn=function(e){let t=[],n=0,s=0;for(;n<e.length;){let r=e[n++];if(r<128)t[s++]=String.fromCharCode(r);else if(r>191&&r<224){let i=e[n++];t[s++]=String.fromCharCode((r&31)<<6|i&63)}else if(r>239&&r<365){let i=e[n++],o=e[n++],a=e[n++],l=((r&7)<<18|(i&63)<<12|(o&63)<<6|a&63)-65536;t[s++]=String.fromCharCode(55296+(l>>10)),t[s++]=String.fromCharCode(56320+(l&1023))}else{let i=e[n++],o=e[n++];t[s++]=String.fromCharCode((r&15)<<12|(i&63)<<6|o&63)}}return t.join("")},te={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let r=0;r<e.length;r+=3){let i=e[r],o=r+1<e.length,a=o?e[r+1]:0,l=r+2<e.length,c=l?e[r+2]:0,f=i>>2,h=(i&3)<<4|a>>4,m=(a&15)<<2|c>>6,b=c&63;l||(b=64,o||(m=64)),s.push(n[f],n[h],n[m],n[b])}return s.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(pt(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):wn(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let r=0;r<e.length;){let i=n[e.charAt(r++)],a=r<e.length?n[e.charAt(r)]:0;++r;let c=r<e.length?n[e.charAt(r)]:64;++r;let h=r<e.length?n[e.charAt(r)]:64;if(++r,i==null||a==null||c==null||h==null)throw new _e;let m=i<<2|a>>4;if(s.push(m),c!==64){let b=a<<4&240|c>>2;if(s.push(b),h!==64){let G=c<<6&192|h;s.push(G)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},_e=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Sn=function(e){let t=pt(e);return te.encodeByteArray(t,!0)},we=function(e){return Sn(e).replace(/\./g,"")},ee=function(e){try{return te.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function L(e){return mt(void 0,e)}function mt(e,t){if(!(t instanceof Object))return t;switch(t.constructor){case Date:let n=t;return new Date(n.getTime());case Object:e===void 0&&(e={});break;case Array:e=[];break;default:return t}for(let n in t)!t.hasOwnProperty(n)||!An(n)||(e[n]=mt(e[n],t[n]));return e}function An(e){return e!=="__proto__"}function K(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var Tn=()=>K().__FIREBASE_DEFAULTS__,Cn=()=>{if(typeof process>"u"||typeof process.env>"u")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},On=()=>{if(typeof document>"u")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&ee(e[1]);return t&&JSON.parse(t)},Rn=()=>{try{return dt()||Tn()||Cn()||On()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}};var Se=()=>Rn()?.config;var R=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,s))}}};function Y(){try{return typeof indexedDB=="object"}catch{return!1}}function gt(){return new Promise((e,t)=>{try{let n=!0,s="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(s);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(s),e(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{t(r.error?.message||"")}}catch(n){t(n)}})}var In="FirebaseError",I=class e extends Error{constructor(t,n,s){super(n),this.code=t,this.customData=s,this.name=In,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,U.prototype.create)}},U=class{constructor(t,n,s){this.service=t,this.serviceName=n,this.errors=s}create(t,...n){let s=n[0]||{},r=`${this.service}/${t}`,i=this.errors[t],o=i?vn(i,s):"Error",a=`${this.serviceName}: ${o} (${r}).`;return new I(r,a,s)}};function vn(e,t){try{let n=0,s="";for(;n<e.length;){let r=e.indexOf("{$",n);if(r===-1){s+=e.substring(n);break}let i=e.indexOf("}",r+2);if(i===-1){s+=e.substring(n);break}let o=e.substring(r+2,i),a=t[o];s+=e.substring(n,r)+(a!=null?String(a):`<${o}?>`),n=i+1}return s}catch{return e}}function ft(e){return JSON.parse(e)}var Dn=function(e){let t={},n={},s={},r="";try{let i=e.split(".");t=ft(ee(i[0])||""),n=ft(ee(i[1])||""),r=i[2],s=n.d||{},delete n.d}catch{}return{header:t,claims:n,data:s,signature:r}};var Et=function(e){let t=Dn(e).claims;return typeof t=="object"&&t.hasOwnProperty("iat")?t.iat:null};function ne(e,t){if(e===t)return!0;let n=Object.keys(e),s=Object.keys(t);for(let r of n){if(!s.includes(r))return!1;let i=e[r],o=t[r];if(ht(i)&&ht(o)){if(!ne(i,o))return!1}else if(i!==o)return!1}for(let r of s)if(!n.includes(r))return!1;return!0}function ht(e){return e!==null&&typeof e=="object"}var ni=14400*1e3;function se(e){return e&&e._delegate?e._delegate:e}var _=class{constructor(t,n,s){this.name=t,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var F="[DEFAULT]";var Ae=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let s=new R;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{let r=this.getOrInitializeService({instanceIdentifier:n});r&&s.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){let n=this.normalizeInstanceIdentifier(t?.identifier),s=t?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(Nn(t))try{this.getOrInitializeService({instanceIdentifier:F})}catch{}for(let[n,s]of this.instancesDeferred.entries()){let r=this.normalizeInstanceIdentifier(n);try{let i=this.getOrInitializeService({instanceIdentifier:r});s.resolve(i)}catch{}}}}clearInstance(t=F){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=F){return this.instances.has(t)}getOptions(t=F){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,s=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let r=this.getOrInitializeService({instanceIdentifier:s,options:n});for(let[i,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(i);s===a&&o.resolve(r)}return r}onInit(t,n){let s=this.normalizeInstanceIdentifier(n),r=this.onInitCallbacks.get(s)??new Set;r.add(t),this.onInitCallbacks.set(s,r);let i=this.instances.get(s);return i&&t(i,s),()=>{r.delete(t)}}invokeOnInitCallbacks(t,n){let s=this.onInitCallbacks.get(n);if(s)for(let r of s)try{r(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let s=this.instances.get(t);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:kn(t),options:n}),this.instances.set(t,s),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(s,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,s)}catch{}return s||null}normalizeInstanceIdentifier(t=F){return this.component?this.component.multipleInstances?t:F:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function kn(e){return e===F?void 0:e}function Nn(e){return e.instantiationMode==="EAGER"}var re=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new Ae(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var Ln=[],p;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(p||(p={}));var Pn={debug:p.DEBUG,verbose:p.VERBOSE,info:p.INFO,warn:p.WARN,error:p.ERROR,silent:p.SILENT},Mn=p.INFO,xn={[p.DEBUG]:"log",[p.VERBOSE]:"log",[p.INFO]:"info",[p.WARN]:"warn",[p.ERROR]:"error"},$n=(e,t,...n)=>{if(t<e.logLevel)return;let s=new Date().toISOString(),r=xn[t];if(r)console[r](`[${s}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},P=class{constructor(t){this.name=t,this._logLevel=Mn,this._logHandler=$n,this._userLogHandler=null,Ln.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in p))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?Pn[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,p.DEBUG,...t),this._logHandler(this,p.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,p.VERBOSE,...t),this._logHandler(this,p.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,p.INFO,...t),this._logHandler(this,p.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,p.WARN,...t),this._logHandler(this,p.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,p.ERROR,...t),this._logHandler(this,p.ERROR,...t)}};var Un=(e,t)=>t.some(n=>e instanceof n),yt,bt;function Fn(){return yt||(yt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Bn(){return bt||(bt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var _t=new WeakMap,Ce=new WeakMap,wt=new WeakMap,Te=new WeakMap,Re=new WeakMap;function Hn(e){let t=new Promise((n,s)=>{let r=()=>{e.removeEventListener("success",i),e.removeEventListener("error",o)},i=()=>{n(S(e.result)),r()},o=()=>{s(e.error),r()};e.addEventListener("success",i),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&_t.set(n,e)}).catch(()=>{}),Re.set(t,e),t}function Gn(e){if(Ce.has(e))return;let t=new Promise((n,s)=>{let r=()=>{e.removeEventListener("complete",i),e.removeEventListener("error",o),e.removeEventListener("abort",o)},i=()=>{n(),r()},o=()=>{s(e.error||new DOMException("AbortError","AbortError")),r()};e.addEventListener("complete",i),e.addEventListener("error",o),e.addEventListener("abort",o)});Ce.set(e,t)}var Oe={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return Ce.get(e);if(t==="objectStoreNames")return e.objectStoreNames||wt.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return S(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function St(e){Oe=e(Oe)}function Vn(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let s=e.call(ie(this),t,...n);return wt.set(s,t.sort?t.sort():[t]),S(s)}:Bn().includes(e)?function(...t){return e.apply(ie(this),t),S(_t.get(this))}:function(...t){return S(e.apply(ie(this),t))}}function jn(e){return typeof e=="function"?Vn(e):(e instanceof IDBTransaction&&Gn(e),Un(e,Fn())?new Proxy(e,Oe):e)}function S(e){if(e instanceof IDBRequest)return Hn(e);if(Te.has(e))return Te.get(e);let t=jn(e);return t!==e&&(Te.set(e,t),Re.set(t,e)),t}var ie=e=>Re.get(e);function Tt(e,t,{blocked:n,upgrade:s,blocking:r,terminated:i}={}){let o=indexedDB.open(e,t),a=S(o);return s&&o.addEventListener("upgradeneeded",l=>{s(S(o.result),l.oldVersion,l.newVersion,S(o.transaction),l)}),n&&o.addEventListener("blocked",l=>n(l.oldVersion,l.newVersion,l)),a.then(l=>{i&&l.addEventListener("close",()=>i()),r&&l.addEventListener("versionchange",c=>r(c.oldVersion,c.newVersion,c))}).catch(()=>{}),a}var Wn=["get","getKey","getAll","getAllKeys","count"],zn=["put","add","delete","clear"],Ie=new Map;function At(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(Ie.get(t))return Ie.get(t);let n=t.replace(/FromIndex$/,""),s=t!==n,r=zn.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(r||Wn.includes(n)))return;let i=async function(o,...a){let l=this.transaction(o,r?"readwrite":"readonly"),c=l.store;return s&&(c=c.index(a.shift())),(await Promise.all([c[n](...a),r&&l.done]))[0]};return Ie.set(t,i),i}St(e=>({...e,get:(t,n,s)=>At(t,n)||e.get(t,n,s),has:(t,n)=>!!At(t,n)||e.has(t,n)}));var De=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(qn(n)){let s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}};function qn(e){return e.getComponent()?.type==="VERSION"}var ke="@firebase/app",Ct="0.16.7";var D=new P("@firebase/app"),Kn="@firebase/app-compat",Yn="@firebase/analytics-compat",Jn="@firebase/analytics",Xn="@firebase/app-check-compat",Qn="@firebase/app-check",Zn="@firebase/auth",es="@firebase/auth-compat",ts="@firebase/crashlytics",ns="@firebase/database",ss="@firebase/data-connect",rs="@firebase/database-compat",is="@firebase/functions",os="@firebase/functions-compat",as="@firebase/installations",cs="@firebase/installations-compat",ls="@firebase/messaging",us="@firebase/messaging-compat",ds="@firebase/performance",fs="@firebase/performance-compat",hs="@firebase/remote-config",ps="@firebase/remote-config-compat",ms="@firebase/storage",gs="@firebase/storage-compat",Es="@firebase/firestore",ys="@firebase/ai",bs="@firebase/firestore-compat",_s="firebase";var Ne="[DEFAULT]",ws={[ke]:"fire-core",[Kn]:"fire-core-compat",[Jn]:"fire-analytics",[Yn]:"fire-analytics-compat",[Qn]:"fire-app-check",[Xn]:"fire-app-check-compat",[Zn]:"fire-auth",[es]:"fire-auth-compat",[ts]:"fire-cls",[ns]:"fire-rtdb",[ss]:"fire-data-connect",[rs]:"fire-rtdb-compat",[is]:"fire-fn",[os]:"fire-fn-compat",[as]:"fire-iid",[cs]:"fire-iid-compat",[ls]:"fire-fcm",[us]:"fire-fcm-compat",[ds]:"fire-perf",[fs]:"fire-perf-compat",[hs]:"fire-rc",[ps]:"fire-rc-compat",[ms]:"fire-gcs",[gs]:"fire-gcs-compat",[Es]:"fire-fst",[bs]:"fire-fst-compat",[ys]:"fire-vertex","fire-js":"fire-js",[_s]:"fire-js-all"};var oe=new Map,Ss=new Map,Le=new Map;function Ot(e,t){try{e.container.addComponent(t)}catch(n){D.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function M(e){let t=e.name;if(Le.has(t))return D.debug(`There were multiple attempts to register component ${t}.`),!1;Le.set(t,e);for(let n of oe.values())Ot(n,e);for(let n of Ss.values())Ot(n,e);return!0}function ae(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function Dt(e){return e==null?!1:e.settings!==void 0}var As={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},v=new U("app","Firebase",As);var Pe=class{constructor(t,n,s){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new _("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw v.create("app-deleted",{appName:this._name})}};function $e(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let s={name:Ne,automaticDataCollectionEnabled:!0,...t},r=s.name;if(typeof r!="string"||!r)throw v.create("bad-app-name",{appName:String(r)});if(n||(n=Se()),!n)throw v.create("no-options");let i=oe.get(r);if(i)if(ne(n,i.options)){if(ne(s,i.config))return i;throw v.create("duplicate-app",{appName:r,mismatchedParam:"config",oldValue:JSON.stringify(i.config),newValue:JSON.stringify(s)})}else throw v.create("duplicate-app",{appName:r,mismatchedParam:"options",oldValue:JSON.stringify(i.options),newValue:JSON.stringify(n)});let o=new re(r);for(let l of Le.values())o.addComponent(l);let a=new Pe(n,s,o);return oe.set(r,a),a}function ce(e=Ne){let t=oe.get(e);if(!t&&e===Ne&&Se())return $e();if(!t)throw v.create("no-app",{appName:e});return t}function A(e,t,n){let s=ws[e]??e;n&&(s+=`-${n}`);let r=s.match(/\s|\//),i=t.match(/\s|\//);if(r||i){let o=[`Unable to register library "${s}" with version "${t}":`];r&&o.push(`library name "${s}" contains illegal characters (whitespace or "/")`),r&&i&&o.push("and"),i&&o.push(`version name "${t}" contains illegal characters (whitespace or "/")`),D.warn(o.join(" "));return}M(new _(`${s}-version`,()=>({library:s,version:t}),"VERSION"))}var Ts="firebase-heartbeat-database",Cs=1,J="firebase-heartbeat-store",ve=null;function kt(){return ve||(ve=Tt(Ts,Cs,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(J)}catch(n){console.warn(n)}}}}).catch(e=>{throw v.create("idb-open",{originalErrorMessage:e.message})})),ve}async function Os(e){try{let n=(await kt()).transaction(J),s=await n.objectStore(J).get(Nt(e));return await n.done,s}catch(t){if(t instanceof I)D.warn(t.message);else{let n=v.create("idb-get",{originalErrorMessage:t?.message});D.warn(n.message)}}}async function Rt(e,t){try{let s=(await kt()).transaction(J,"readwrite");await s.objectStore(J).put(t,Nt(e)),await s.done}catch(n){if(n instanceof I)D.warn(n.message);else{let s=v.create("idb-set",{originalErrorMessage:n?.message});D.warn(s.message)}}}function Nt(e){return`${e.name}!${e.options.appId}`}var Rs=1024,Is=30,Me=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new xe(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=It();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(r=>r.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:n}),this._heartbeatsCache.heartbeats.length>Is){let r=Ds(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(t){D.warn(t)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let t=It(),{heartbeatsToSend:n,unsentEntries:s}=vs(this._heartbeatsCache.heartbeats),r=we(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return D.warn(t),""}}};function It(){return new Date().toISOString().substring(0,10)}function vs(e,t=Rs){let n=[],s=e.slice();for(let r of e){let i=n.find(o=>o.agent===r.agent);if(i){if(i.dates.push(r.date),vt(n)>t){i.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),vt(n)>t){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}var xe=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Y()?gt().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await Os(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Rt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Rt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...t.heartbeats]})}else return}};function vt(e){return we(JSON.stringify({version:2,heartbeats:e})).length}function Ds(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let s=1;s<e.length;s++)e[s].date<n&&(n=e[s].date,t=s);return t}function ks(e){M(new _("platform-logger",t=>new De(t),"PRIVATE")),M(new _("heartbeat",t=>new Me(t),"PRIVATE")),A(ke,Ct,e),A(ke,Ct,"esm2020"),A("fire-js","")}ks("");var Ns="firebase",Ls="13.4.0";A(Ns,Ls,"app");var Be=new Map,xt={activated:!1,tokenObservers:[]},Ps={initialized:!1,enabled:!1};function w(e){return Be.get(e)||{...xt}}function Ms(e,t){return Be.set(e,t),Be.get(e)}function de(){return Ps}var xs="https://content-firebaseappcheck.googleapis.com/v1";var $s="exchangeDebugToken",Lt={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},Di=1440*60*1e3;var He=class{constructor(t,n,s,r,i){if(this.operation=t,this.retryPolicy=n,this.getWaitDuration=s,this.lowerBound=r,this.upperBound=i,this.pending=null,this.nextErrorWaitInterval=r,r>i)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.nextErrorWaitInterval=this.lowerBound,this.process(!0).catch(()=>{})}stop(){this.pending&&(this.pending.reject("cancelled"),this.pending=null)}isRunning(){return!!this.pending}async process(t){this.stop();try{this.pending=new R,this.pending.promise.catch(n=>{}),await Us(this.getNextRun(t)),this.pending.resolve(),await this.pending.promise,this.pending=new R,this.pending.promise.catch(n=>{}),await this.operation(),this.pending.resolve(),await this.pending.promise,this.process(!0).catch(()=>{})}catch(n){this.retryPolicy(n)?this.process(!1).catch(()=>{}):this.stop()}}getNextRun(t){if(t)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),n}}};function Us(e){return new Promise(t=>{setTimeout(t,e)})}var Fs={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}"},T=new U("appCheck","AppCheck",Fs);function $t(e){if(!w(e).activated)throw T.create("use-before-activation",{appName:e.name})}async function Ut({url:e,body:t},n){let s={"Content-Type":"application/json"},r=n.getImmediate({optional:!0});if(r){let h=await r.getHeartbeatsHeader();h&&(s["X-Firebase-Client"]=h)}let i={method:"POST",body:JSON.stringify(t),headers:s},o;try{o=await fetch(e,i)}catch(h){throw T.create("fetch-network-error",{originalErrorMessage:h?.message})}if(o.status!==200)throw T.create("fetch-status-error",{httpStatus:o.status});let a;try{a=await o.json()}catch(h){throw T.create("fetch-parse-error",{originalErrorMessage:h?.message})}let l=a.ttl.match(/^([\d.]+)(s)$/);if(!l||!l[2]||isNaN(Number(l[1])))throw T.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${a.ttl}`});let c=Number(l[1])*1e3,f=Date.now();return{token:a.token,expireTimeMillis:f+c,issuedAtTimeMillis:f}}function Ft(e,t){let{projectId:n,appId:s,apiKey:r}=e.options;return{url:`${xs}/projects/${n}/apps/${s}:${$s}?key=${r}`,body:{debug_token:t}}}var Bs="firebase-app-check-database",Hs=1,X="firebase-app-check-store",Bt="debug-token",le=null;function Ht(){return le||(le=new Promise((e,t)=>{try{let n=indexedDB.open(Bs,Hs);n.onsuccess=s=>{e(s.target.result)},n.onerror=s=>{t(T.create("storage-open",{originalErrorMessage:s.target.error?.message}))},n.onupgradeneeded=s=>{let r=s.target.result;s.oldVersion===0&&r.createObjectStore(X,{keyPath:"compositeKey"})}}catch(n){t(T.create("storage-open",{originalErrorMessage:n?.message}))}}),le)}function Gs(e){return Vt(jt(e))}function Vs(e,t){return Gt(jt(e),t)}function js(e){return Gt(Bt,e)}function Ws(){return Vt(Bt)}async function Gt(e,t){let s=(await Ht()).transaction(X,"readwrite"),i=s.objectStore(X).put({compositeKey:e,value:t});return new Promise((o,a)=>{i.onsuccess=l=>{o()},s.onerror=l=>{a(T.create("storage-set",{originalErrorMessage:l.target.error?.message}))}})}async function Vt(e){let n=(await Ht()).transaction(X,"readonly"),r=n.objectStore(X).get(e);return new Promise((i,o)=>{r.onsuccess=a=>{let l=a.target.result;i(l?l.value:void 0)},n.onerror=a=>{o(T.create("storage-get",{originalErrorMessage:a.target.error?.message}))}})}function jt(e){return`${e.options.appId}-${e.name}`}var x=new P("@firebase/app-check");async function zs(e){if(Y()){let t;try{t=await Gs(e)}catch(n){x.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return t}}function Ue(e,t){return Y()?Vs(e,t).catch(n=>{x.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function qs(e){let t;try{t=await Ws()}catch{}if(t)return t;{let n=crypto.randomUUID(),s=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,r=e?.options.appId,i=e?.options.projectId;return i&&r?s+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${i}/appcheck/apps?selectedAppId=${r}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${i} --app ${r}

`:s+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,s+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(s),js(n).catch(o=>x.warn(`Failed to persist debug token to IndexedDB. Error: ${o}`)),n}}function je(){return de().enabled}async function We(){let e=de();if(e.enabled&&e.token)return e.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function Ks(e){let t=K(),n=de();if(n.initialized=!0,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&t.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let s=new R;n.token=s,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?s.resolve(t.FIREBASE_APPCHECK_DEBUG_TOKEN):s.resolve(qs(e))}var Ys={error:"UNKNOWN_ERROR"};function Js(e){return te.encodeString(JSON.stringify(e),!1)}async function Ge(e,t=!1,n=!1){let s=e.app;$t(s);let r=w(s),i=r.token,o;if(i&&!V(i)&&(r.token=void 0,i=void 0),!i){let c=await r.cachedTokenPromise;c&&(V(c)?i=c:await Ue(s,void 0))}if(!t&&i&&V(i))return{token:i.token};let a=!1;if(je())try{let c=await We();r.exchangeTokenPromise||(r.exchangeTokenPromise=Ut(Ft(s,c),e.heartbeatServiceProvider).finally(()=>{r.exchangeTokenPromise=void 0}),a=!0);let f=await r.exchangeTokenPromise;return await Ue(s,f),r.token=f,{token:f.token}}catch(c){return c.code==="appCheck/throttled"||c.code==="appCheck/initial-throttle"?x.warn(c.message):n&&x.error(c),Fe(c)}try{r.exchangeTokenPromise||(r.exchangeTokenPromise=r.provider.getToken().finally(()=>{r.exchangeTokenPromise=void 0}),a=!0),i=await w(s).exchangeTokenPromise}catch(c){c.code==="appCheck/throttled"||c.code==="appCheck/initial-throttle"?x.warn(c.message):n&&x.error(c),o=c}let l;return i?o?V(i)?l={token:i.token,internalError:o}:l=Fe(o):(l={token:i.token},r.token=i,await Ue(s,i)):l=Fe(o),a&&qt(s,l),l}async function Xs(e){let t=e.app;$t(t);let{provider:n}=w(t);if(je()){let s=await We(),r=Ft(t,s);r.body.limited_use=!0;let{token:i}=await Ut(r,e.heartbeatServiceProvider);return{token:i}}else{let{token:s}=await n.getToken(!0);return{token:s}}}function Wt(e,t,n,s){let{app:r}=e,i=w(r),o={next:n,error:s,type:t};if(i.tokenObservers=[...i.tokenObservers,o],i.token&&V(i.token)){let a=i.token;Promise.resolve().then(()=>{n({token:a.token}),Pt(e)}).catch(()=>{})}i.cachedTokenPromise.then(()=>Pt(e))}function zt(e,t){let n=w(e),s=n.tokenObservers.filter(r=>r.next!==t);s.length===0&&n.tokenRefresher&&n.tokenRefresher.isRunning()&&n.tokenRefresher.stop(),n.tokenObservers=s}function Pt(e){let{app:t}=e,n=w(t),s=n.tokenRefresher;s||(s=Qs(e),n.tokenRefresher=s),!s.isRunning()&&n.isTokenAutoRefreshEnabled&&s.start()}function Qs(e){let{app:t}=e;return new He(async()=>{let n=w(t),s;if(n.token?s=await Ge(e,!0):s=await Ge(e),s.error)throw s.error;if(s.internalError)throw s.internalError},()=>!0,()=>{let n=w(t);if(n.token){let s=n.token.issuedAtTimeMillis+(n.token.expireTimeMillis-n.token.issuedAtTimeMillis)*.5+3e5,r=n.token.expireTimeMillis-300*1e3;return s=Math.min(s,r),Math.max(0,s-Date.now())}else return 0},Lt.RETRIAL_MIN_WAIT,Lt.RETRIAL_MAX_WAIT)}function qt(e,t){let n=w(e).tokenObservers;for(let s of n)try{s.type==="EXTERNAL"&&t.error!=null?s.error(t.error):s.next(t)}catch{}}function V(e){return e.expireTimeMillis-Date.now()>0}function Fe(e){return{token:Js(Ys),error:e}}var Ve=class{constructor(t,n){this.app=t,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:t}=w(this.app);for(let n of t)zt(this.app,n.next);return Promise.resolve()}};function Zs(e,t){return new Ve(e,t)}function er(e){return{getToken:t=>Ge(e,t),getLimitedUseToken:()=>Xs(e),addTokenListener:t=>Wt(e,"INTERNAL",t),removeTokenListener:t=>zt(e.app,t)}}var tr="@firebase/app-check",nr="0.13.2";var ue=class e{constructor(t){this._customProviderOptions=t}async getToken(){let t=await this._customProviderOptions.getToken(),n=Et(t.token),s=n!==null&&n<Date.now()&&n>0?n*1e3:Date.now();return{...t,issuedAtTimeMillis:s}}initialize(t){this._app=t}isEqual(t){return t instanceof e?this._customProviderOptions.getToken.toString()===t._customProviderOptions.getToken.toString():!1}};function Kt(e=ce(),t){e=se(e);let n=ae(e,"app-check");if(de().initialized||Ks(e),je()&&We().then(r=>{console.log(`Firebase App Check debug token: ${r}`)}),n.isInitialized()){let r=n.getImmediate(),i=n.getOptions();if(i&&!!i.isTokenAutoRefreshEnabled==!!t.isTokenAutoRefreshEnabled&&i.provider?.isEqual(t.provider))return r;throw T.create("already-initialized",{appName:e.name})}let s=n.initialize({options:t});return sr(e,t.provider,t.isTokenAutoRefreshEnabled),w(e).isTokenAutoRefreshEnabled&&Wt(s,"INTERNAL",()=>{}),s}function sr(e,t,n=!1){let s=Ms(e,{...xt});s.activated=!0,s.provider=t,s.cachedTokenPromise=zs(e).then(r=>(r&&V(r)&&(s.token=r,qt(e,{token:r.token})),r)),s.isTokenAutoRefreshEnabled=n&&e.automaticDataCollectionEnabled,!e.automaticDataCollectionEnabled&&n&&x.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),s.provider.initialize(e)}var rr="app-check",Mt="app-check-internal";function ir(){M(new _(rr,e=>{let t=e.getProvider("app").getImmediate(),n=e.getProvider("heartbeat");return Zs(t,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider(Mt).initialize()})),M(new _(Mt,e=>{let t=e.getProvider("app-check").getImmediate();return er(t)},"PUBLIC").setInstantiationMode("EXPLICIT")),A(tr,nr)}ir();var Yt="@firebase/ai",Je="3.1.0";var j="AI",or="global",ar="firebasevertexai.googleapis.com",he="v1beta",Jt=Je,cr="gl-js",lr="hybrid",ur=180*1e3,dr="gemini-3.5-flash-lite";var d=class e extends I{constructor(t,n,s){let r=j,i=`${r}/${t}`,o=`${r}: ${n} (${i})`;super(t,o),this.code=t,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,e),Object.setPrototypeOf(this,e.prototype),this.toString=()=>o}};var Xt=["user","model","function","system"];var sn={HARM_SEVERITY_NEGLIGIBLE:"HARM_SEVERITY_NEGLIGIBLE",HARM_SEVERITY_LOW:"HARM_SEVERITY_LOW",HARM_SEVERITY_MEDIUM:"HARM_SEVERITY_MEDIUM",HARM_SEVERITY_HIGH:"HARM_SEVERITY_HIGH",HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"};var E={STOP:"STOP",MAX_TOKENS:"MAX_TOKENS",SAFETY:"SAFETY",RECITATION:"RECITATION",OTHER:"OTHER",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"};var y={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},$={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};var u={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",ALREADY_INITIALIZED:"already-initialized",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported"};var N={AGENT_PLATFORM:"AGENT_PLATFORM",GOOGLE_AI:"GOOGLE_AI"};var pe=class{constructor(t){this.backendType=t}},H=class extends pe{constructor(){super(N.GOOGLE_AI)}_getModelPath(t,n){return`/${he}/projects/${t}/${n}`}_getTemplatePath(t,n){return`/${he}/projects/${t}/templates/${n}`}},me=class extends pe{constructor(t){super(N.AGENT_PLATFORM),this.location=or,t&&(this.location=t)}_getModelPath(t,n){return`/${he}/projects/${t}/locations/${this.location}/${n}`}_getTemplatePath(t,n){return`/${he}/projects/${t}/locations/${this.location}/templates/${n}`}};function fr(e){if(e instanceof H)return`${j}/googleai`;if(e instanceof me)return`${j}/agentplatform/${e.location}`;throw new d(u.ERROR,`Invalid backend: ${JSON.stringify(e.backendType)}`)}function hr(e){let t=e.split("/");if(t[0]!==j)throw new d(u.ERROR,`Invalid instance identifier, unknown prefix '${t[0]}'`);switch(t[1]){case"agentplatform":let s=t[2];if(!s)throw new d(u.ERROR,`Invalid instance identifier, unknown location '${e}'`);return new me(s);case"googleai":return new H;default:throw new d(u.ERROR,`Invalid instance identifier string: '${e}'`)}}var g=new P("@firebase/ai"),k;(function(e){e.UNAVAILABLE="unavailable",e.DOWNLOADABLE="downloadable",e.DOWNLOADING="downloading",e.AVAILABLE="available"})(k||(k={}));var rn={type:"text",languages:["en"]},ze=[rn,{type:"image"}],qe=[rn],ge=class e{constructor(t,n,s){this.languageModelProvider=t,this.mode=n,this.downloadPromise=null,this.onDeviceParams={createOptions:{expectedInputs:ze,expectedOutputs:qe}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=ze),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=qe)):this.onDeviceParams.createOptions={expectedInputs:ze,expectedOutputs:qe})}async isAvailable(t){if(!this.mode)return g.debug("On-device inference unavailable because mode is undefined."),!1;if(this.mode===y.ONLY_IN_CLOUD)return g.debug('On-device inference unavailable because mode is "only_in_cloud".'),!1;let n=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);if(this.mode===y.ONLY_ON_DEVICE){if(n===k.UNAVAILABLE)throw new d(u.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(n===k.DOWNLOADABLE||n===k.DOWNLOADING){g.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(s){throw new d(u.ERROR,s.message)}return!0}return!0}return n!==k.AVAILABLE?(g.debug(`On-device inference unavailable because availability is "${n}".`),!1):e.isOnDeviceRequest(t)?!0:(g.debug("On-device inference unavailable because request is incompatible."),!1)}async generateContent(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),r=await n.prompt(s,this.onDeviceParams.promptOptions);return e.toResponse(r)}async generateContentStream(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),r=n.promptStreaming(s,this.onDeviceParams.promptOptions);return e.toStreamResponse(r)}async countTokens(t){throw new d(u.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(t){if(t.contents.length===0)return g.debug("Empty prompt rejected for on-device inference."),!1;for(let n of t.contents){if(n.parts.some(s=>"functionResponse"in s))return g.debug("Content with a function response part rejected for on-device inference."),!1;for(let s of n.parts)if("inlineData"in s&&s.inlineData&&e.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return g.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(t){let n=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);return(n===k.DOWNLOADABLE||n===k.DOWNLOADING)&&this.download(t),n}download(t){if(this.downloadPromise)return;let n={...this.onDeviceParams.createOptions};n&&!n.monitor&&t&&(n.monitor=s=>{s.addEventListener("downloadprogress",r=>{t(r.loaded)})}),this.downloadPromise=this.languageModelProvider?.create(n).finally(()=>{this.downloadPromise=null})}static async toLanguageModelMessage(t){let n=await Promise.all(t.parts.map(e.toLanguageModelMessageContent));return{role:e.toLanguageModelMessageRole(t.role),content:n}}static async toLanguageModelMessageContent(t){if("text"in t&&typeof t.text=="string")return{type:"text",value:t.text};if("inlineData"in t&&t.inlineData){let s=await(await fetch(`data:${t.inlineData.mimeType};base64,${t.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new d(u.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(t){return t==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new d(u.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");let t=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=t,t}static toResponse(t){return{json:async()=>({candidates:[{content:{parts:[{text:t}]}}]})}}static toStreamResponse(t){let n=new TextEncoder;return{body:t.pipeThrough(new TransformStream({transform(s,r){let i=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});r.enqueue(n.encode(`data: ${i}

`))}}))}}};ge.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function pr(e,t,n){let r=(t||K()).LanguageModel;if(r&&e)return new ge(r,e,n)}var Xe=class{constructor(t,n,s,r,i){this.app=t,this.backend=n,this.chromeAdapterFactory=i;let o=r?.getImmediate({optional:!0}),a=s?.getImmediate({optional:!0});this.auth=a||null,this.appCheck=o||null}_delete(){return Promise.resolve()}set options(t){this._options=t}get options(){return this._options}};function mr(e,{instanceIdentifier:t}){if(!t)throw new d(u.ERROR,"AIService instance identifier is undefined.");let n=hr(t),s=e.getProvider("app").getImmediate(),r=e.getProvider("auth-internal"),i=e.getProvider("app-check-internal");return new Xe(s,n,r,i,pr)}function gr(e){if(e.app?.options?.apiKey)if(e.app?.options?.projectId){if(!e.app?.options?.appId)throw new d(u.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new d(u.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new d(u.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');let t={apiKey:e.app.options.apiKey,project:e.app.options.projectId,appId:e.app.options.appId,automaticDataCollectionEnabled:e.app.automaticDataCollectionEnabled,backend:e.backend};if(Dt(e.app)&&e.app.settings.appCheckToken){let n=e.app.settings.appCheckToken;t.getAppCheckToken=()=>Promise.resolve({token:n})}else e.appCheck&&(e.options?.useLimitedUseAppCheckTokens?t.getAppCheckToken=()=>e.appCheck.getLimitedUseToken():t.getAppCheckToken=()=>e.appCheck.getToken());return e.auth&&(t.getAuthToken=()=>e.auth.getToken()),t}var Qe=class e{constructor(t,n){this._apiSettings=gr(t),this.model=e.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(t,n){return n===N.GOOGLE_AI?e.normalizeGoogleAIModelName(t):e.normalizeVertexAIModelName(t)}static normalizeGoogleAIModelName(t){return`models/${t}`}static normalizeVertexAIModelName(t){let n;return t.includes("/")?t.startsWith("models/")?n=`publishers/google/${t}`:n=t:n=`publishers/google/models/${t}`,n}};var Er="Timeout has expired.",Ke="AbortError",Ze=class{constructor(t){this.params=t}toString(){let t=new URL(this.baseUrl);return t.pathname=this.pathname,t.search=this.queryParams.toString(),t.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){return this.params.singleRequestOptions?.baseUrl??`https://${ar}`}get queryParams(){let t=new URLSearchParams;return this.params.stream&&t.set("alt","sse"),t}};function yr(e){let t=[];return t.push(`${cr}/${Jt}`),t.push(`fire/${Jt}`),(e.params.apiSettings.inferenceMode===y.PREFER_ON_DEVICE||e.params.apiSettings.inferenceMode===y.PREFER_IN_CLOUD)&&t.push(lr),t.join(" ")}async function br(e){let t=new Headers;if(t.append("Content-Type","application/json"),t.append("x-goog-api-client",yr(e)),t.append("x-goog-api-key",e.params.apiSettings.apiKey),e.params.apiSettings.automaticDataCollectionEnabled&&t.append("X-Firebase-Appid",e.params.apiSettings.appId),e.params.apiSettings.getAppCheckToken){let n=await e.params.apiSettings.getAppCheckToken();n&&(t.append("X-Firebase-AppCheck",n.token),n.error&&g.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(e.params.apiSettings.getAuthToken){let n=await e.params.apiSettings.getAuthToken();n&&t.append("Authorization",`Firebase ${n.accessToken}`)}return t}async function st(e,t){let n=new Ze(e),s,r=e.singleRequestOptions?.signal,i=e.singleRequestOptions?.timeout!=null&&e.singleRequestOptions.timeout>=0?e.singleRequestOptions.timeout:ur,o=new AbortController,a=setTimeout(()=>{o.abort(new DOMException(Er,Ke)),g.debug(`Aborting request to ${n} due to timeout (${i}ms)`)},i),l=AbortSignal.any(r?[r,o.signal]:[o.signal]);if(r&&r.aborted)throw clearTimeout(a),new DOMException(r.reason??"Aborted externally before fetch",Ke);try{let c={method:"POST",headers:await br(n),signal:l,body:t};if(s=await fetch(n.toString(),c),!s.ok){let f="",h;try{let m=await s.json();f=m.error.message,m.error.details&&(f+=` ${JSON.stringify(m.error.details)}`,h=m.error.details)}catch{}throw s.status===403&&h&&h.some(m=>m.reason==="SERVICE_DISABLED")&&h.some(m=>m.links?.[0]?.description.includes("Google developers console API activation"))?new d(u.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:h}):new d(u.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${f}`,{status:s.status,statusText:s.statusText,errorDetails:h})}}catch(c){let f=c;throw c.code!==u.FETCH_ERROR&&c.code!==u.API_NOT_ENABLED&&c instanceof Error&&c.name!==Ke&&(f=new d(u.ERROR,`Error fetching from ${n.toString()}: ${c.message}`),f.stack=c.stack),f}finally{clearTimeout(a)}return s}function fe(e){if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&g.warn(`This response had ${e.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),an(e.candidates[0]))throw new d(u.RESPONSE_ERROR,`Response error: ${B(e)}. Response body stored in error.response`,{response:e});return!0}else return!1}function C(e){return"type"in e&&e.type?e:e.text!==void 0?{...e,type:"text"}:e.inlineData!==void 0?{...e,type:"inlineData"}:e.functionCall!==void 0?{...e,type:"functionCall"}:e.functionResponse!==void 0?{...e,type:"functionResponse"}:e.fileData!==void 0?{...e,type:"fileData"}:e.executableCode!==void 0?{...e,type:"executableCode"}:e.codeExecutionResult!==void 0?{...e,type:"codeExecutionResult"}:e}function Ee(e,t=$.IN_CLOUD){if(e.candidates?.[0]&&!e.candidates[0].hasOwnProperty("index")&&(e.candidates[0].index=0),e.candidates)for(let s of e.candidates)s.content?.parts&&(s.content.parts=s.content.parts.map(C));let n=_r(e);return n.inferenceSource=t,n}function _r(e){return e.text=()=>{if(fe(e))return Qt(e,t=>!("thought"in t&&t.thought));if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Text not available. ${B(e)}`,{response:e});return""},e.thoughtSummary=()=>{if(fe(e)){let t=Qt(e,n=>!!("thought"in n&&n.thought));return t===""?void 0:t}else if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Thought summary not available. ${B(e)}`,{response:e})},e.inlineDataParts=()=>{if(fe(e))return wr(e);if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Data not available. ${B(e)}`,{response:e})},e.functionCalls=()=>{if(fe(e))return on(e);if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Function call not available. ${B(e)}`,{response:e})},e}function Qt(e,t){let n=[];if(e.candidates?.[0].content?.parts)for(let s of e.candidates?.[0].content?.parts){let r=C(s);r.type==="text"&&t(r)&&n.push(r.text)}return n.length>0?n.join(""):""}function on(e){if(!e)return;let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=C(n);s.type==="functionCall"&&t.push(s.functionCall)}if(t.length>0)return t}function wr(e){let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=C(n);s.type==="inlineData"&&t.push(s)}if(t.length>0)return t}var Sr=[E.RECITATION,E.SAFETY,E.BLOCKLIST,E.PROHIBITED_CONTENT,E.SPII,E.MALFORMED_FUNCTION_CALL,E.IMAGE_SAFETY,E.IMAGE_PROHIBITED_CONTENT,E.IMAGE_OTHER,E.NO_IMAGE,E.IMAGE_RECITATION,E.LANGUAGE,E.UNEXPECTED_TOOL_CALL,E.TOO_MANY_TOOL_CALLS,E.MISSING_THOUGHT_SIGNATURE,E.MALFORMED_RESPONSE];function an(e){return!!e.finishReason&&Sr.some(t=>t===e.finishReason)}function B(e){let t="";if((!e.candidates||e.candidates.length===0)&&e.promptFeedback)t+="Response was blocked",e.promptFeedback?.blockReason&&(t+=` due to ${e.promptFeedback.blockReason}`),e.promptFeedback?.blockReasonMessage&&(t+=`: ${e.promptFeedback.blockReasonMessage}`);else if(e.candidates?.[0]){let n=e.candidates[0];an(n)&&(t+=`Candidate was blocked due to ${n.finishReason}`,n.finishMessage&&(t+=`: ${n.finishMessage}`))}return t}function rt(e){if(e!=null){if(typeof e=="string")return{role:"system",parts:[{type:"text",text:e}]};if(e.type==="text"||"text"in e&&typeof e.text=="string")return{role:"system",parts:[L(C(e))]};if(e.parts){let t=e.parts.map(n=>L(C(n)));return e.role?{...e,parts:t}:{role:"system",parts:t}}}}function Q(e){let t=[];if(typeof e=="string")t=[{type:"text",text:e}];else for(let n of e)typeof n=="string"?t.push({type:"text",text:n}):t.push(L(C(n)));return Ar(t)}function Ar(e){let t={role:"user",parts:[]},n=!1,s=!1;for(let r of e)r.type==="functionResponse"||"functionResponse"in r?s=!0:n=!0,t.parts.push(r);if(n&&s)throw new d(u.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new d(u.INVALID_CONTENT,"No Content is provided for sending chat message.");return t}function Ye(e){let t;if(e.contents){let n=e;t={...n,contents:n.contents.map(s=>({...s,parts:s.parts?s.parts.map(C):[]}))}}else t={contents:[Q(e)]};return e.systemInstruction&&(t.systemInstruction=rt(e.systemInstruction)),t}function Tr(e){return e.parts&&Array.isArray(e.parts)?{...e,parts:e.parts.map(it)}:e}function it(e){let t;if("type"in e){let{type:n,...s}=e;t=s}else t=e;return t.functionResponse&&(t={...t,functionResponse:Tr(t.functionResponse)}),t}function ot(e){return e.parts?{...e,parts:e.parts.map(it)}:e}function cn(e){return e==null||typeof e=="string"?e:"parts"in e&&Array.isArray(e.parts)?ot(e):it(e)}function ln(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ot)),t.systemInstruction&&(t.systemInstruction=cn(t.systemInstruction)),t}function Cr(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ot)),t.systemInstruction&&(t.systemInstruction=cn(t.systemInstruction)),t}function un(e){if(e.safetySettings?.forEach(t=>{if(t.method)throw new d(u.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),e.generationConfig?.topK){let t=Math.round(e.generationConfig.topK);t!==e.generationConfig.topK&&(g.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),e.generationConfig.topK=t)}return e}function at(e){return{candidates:e.candidates?Rr(e.candidates):void 0,promptFeedback:e.promptFeedback?Ir(e.promptFeedback):void 0,usageMetadata:e.usageMetadata}}function Or(e,t){return{generateContentRequest:{model:t,...e}}}function Rr(e){let t=[],n;return t&&e.forEach(s=>{let r;if(s.citationMetadata&&(r={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(o=>({...o,severity:o.severity??sn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:o.probabilityScore??0,severityScore:o.severityScore??0}))),s.content?.parts?.some(o=>"videoMetadata"in o&&o.videoMetadata))throw new d(u.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");let i={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:r,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};t.push(i)}),t}function Ir(e){let t=[];return(e.safetyRatings??[]).forEach(s=>{t.push({category:s.category,probability:s.probability,severity:s.severity??sn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:s.probabilityScore??0,severityScore:s.severityScore??0,blocked:s.blocked})}),{blockReason:e.blockReason,safetyRatings:t,blockReasonMessage:e.blockReasonMessage}}var Zt=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function vr(e,t,n){let s=e.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),r=Lr(s),[i,o]=r.tee(),{response:a,firstValue:l}=await Dr(o,t,n);return{stream:Nr(i,t,n),response:a,firstValue:l}}async function Dr(e,t,n){let[s,r]=e.tee(),i=s.getReader(),{value:o}=await i.read();return{firstValue:o,response:kr(r,t,n)}}async function kr(e,t,n){let s=[],r=e.getReader();for(;;){let{done:i,value:o}=await r.read();if(i){let a=Pr(s);return t.backend.backendType===N.GOOGLE_AI&&(a=at(a)),Ee(a,n)}s.push(o)}}async function*Nr(e,t,n){let s=e.getReader();for(;;){let{value:r,done:i}=await s.read();if(i)break;let o;t.backend.backendType===N.GOOGLE_AI?o=Ee(at(r),n):o=Ee(r,n);let a=o.candidates?.[0];!a?.content?.parts&&!a?.finishReason&&!a?.citationMetadata&&!a?.urlContextMetadata||(yield o)}}function Lr(e){let t=e.getReader();return new ReadableStream({start(s){let r="";return i();function i(){return t.read().then(({value:o,done:a})=>{if(a){if(r.trim()){s.error(new d(u.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}r+=o;let l=r.match(Zt),c;for(;l;){try{c=JSON.parse(l[1])}catch{s.error(new d(u.PARSE_FAILED,`Error parsing JSON response: "${l[1]}`));return}s.enqueue(c),r=r.substring(l[0].length),l=r.match(Zt)}return i()})}}})}function Pr(e){let n={promptFeedback:e[e.length-1]?.promptFeedback};for(let s of e)if(s.candidates)for(let r of s.candidates){let i=r.index||0;n.candidates||(n.candidates=[]),n.candidates[i]||(n.candidates[i]={index:r.index}),n.candidates[i].citationMetadata=r.citationMetadata,n.candidates[i].finishReason=r.finishReason,n.candidates[i].finishMessage=r.finishMessage,n.candidates[i].safetyRatings=r.safetyRatings,n.candidates[i].groundingMetadata=r.groundingMetadata;let o=r.urlContextMetadata;if(typeof o=="object"&&o!==null&&Object.keys(o).length>0&&(n.candidates[i].urlContextMetadata=o),r.content){if(!r.content.parts)continue;n.candidates[i].content||(n.candidates[i].content={role:r.content.role||"user",parts:[]});for(let a of r.content.parts){if("text"in a&&a.text==="")continue;if(Object.keys(a).length===0)throw new d(u.INVALID_CONTENT,"Part should have at least one property, but there are none. This is likely caused by a malformed response from the backend.");let l=C({...a});Object.keys(l).length>0&&n.candidates[i].content.parts.push(l)}}}return n}var Mr=[u.FETCH_ERROR,u.ERROR,u.API_NOT_ENABLED];async function dn(e,t,n,s){if(!t)return{response:await s(),inferenceSource:$.IN_CLOUD};switch(t.mode){case y.ONLY_ON_DEVICE:if(await t.isAvailable(e))return{response:await n(),inferenceSource:$.ON_DEVICE};throw new d(u.UNSUPPORTED,"Inference mode is ONLY_ON_DEVICE, but an on-device model is not available.");case y.ONLY_IN_CLOUD:return{response:await s(),inferenceSource:$.IN_CLOUD};case y.PREFER_IN_CLOUD:try{return{response:await s(),inferenceSource:$.IN_CLOUD}}catch(r){if(r instanceof d&&Mr.includes(r.code)&&await t.isAvailable(e))return{response:await n(),inferenceSource:$.ON_DEVICE};throw r}case y.PREFER_ON_DEVICE:return await t.isAvailable(e)?{response:await n(),inferenceSource:$.ON_DEVICE}:{response:await s(),inferenceSource:$.IN_CLOUD};default:throw new d(u.ERROR,`Unexpected infererence mode: ${t.mode}`)}}async function xr(e,t,n,s){return n=ln(n),e.backend.backendType===N.GOOGLE_AI&&(n=un(n)),st({task:"streamGenerateContent",model:t,apiSettings:e,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function fn(e,t,n,s,r){let i=await dn(n,s,()=>s.generateContentStream(n),()=>xr(e,t,n,r));return vr(i.response,e,i.inferenceSource)}async function $r(e,t,n,s){return n=ln(n),e.backend.backendType===N.GOOGLE_AI&&(n=un(n)),st({model:t,task:"generateContent",apiSettings:e,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function hn(e,t,n,s,r){let i=await dn(n,s,()=>s.generateContent(n),()=>$r(e,t,n,r)),o=await Ur(i.response,e);return{response:Ee(o,i.inferenceSource)}}async function Ur(e,t){let n=await e.json();return t.backend.backendType===N.GOOGLE_AI?at(n):n}var en="SILENT_ERROR",tn=10,et=class{constructor(t,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=t}async getHistory(){return await this._sendPromise,L(this._history).map(t=>({...t,parts:t.parts?t.parts.map(C):[]}))}async _sendMessage(t,n){let s={};await this._sendPromise;let r=[];return this._sendPromise=this._sendPromise.then(async()=>{let i,o=0,a=this.requestOptions?.maxSequentialFunctionCalls??tn;do{let l;if(i){o++;let h=await this._callFunctionsAsNeeded(i);l=Q(h)}else l=Q(t);let c=this._formatRequest(l,[...r]);r.push(l);let f=await this._callGenerateContent(c,n);if(f)if(s=f,i=this._getCallableFunctionCalls(f.response),f.response.candidates&&f.response.candidates.length>0){let h={parts:f.response.candidates?.[0].content.parts||[],role:f.response.candidates?.[0].content.role||"model"};r.push(L(h))}else{let h=B(f.response);h&&g.warn(`sendMessage() was unsuccessful. ${h}. Inspect response object for details.`)}else i=void 0}while(i&&o<a);i&&o>=a&&g.warn(`Automatic function calling exceeded the limit of ${a} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(r),s}async _sendMessageStream(t,n){await this._sendPromise;let s=[],i=(async()=>{let o,a=0,l=this.requestOptions?.maxSequentialFunctionCalls??tn,c;do{let f;if(o){a++;let m=await this._callFunctionsAsNeeded(o);f=Q(m)}else f=Q(t);let h=this._formatRequest(f,[...s]);if(s.push(f),c=await this._callGenerateContentStream(h,n),o=this._getCallableFunctionCalls(c.firstValue),o&&c.firstValue&&c.firstValue.candidates&&c.firstValue.candidates.length>0){let m={...c.firstValue.candidates[0].content};m.role||(m.role="model"),s.push(m)}}while(o&&a<l);return o&&a>=l&&g.warn(`Automatic function calling exceeded the limit of ${l} function calls. Returning last model response.`),{stream:c.stream,response:c.response}})();return this._sendPromise=this._sendPromise.then(async()=>i).catch(o=>{throw new Error(en)}).then(o=>o.response).then(o=>{if(o.candidates&&o.candidates.length>0){this._history=this._history.concat(s);let a={...o.candidates[0].content};a.role||(a.role="model"),this._history.push(L(a))}else{let a=B(o);a&&g.warn(`sendMessageStream() was unsuccessful. ${a}. Inspect response object for details.`)}}).catch(o=>{o.message!==en&&o.name!=="AbortError"&&g.error(o)}),i}_getCallableFunctionCalls(t){let n=this.params?.tools?.find(r=>r.functionDeclarations);if(!n?.functionDeclarations)return;let s=on(t);if(s){for(let r of s)if(!n.functionDeclarations?.some(o=>o.name===r.name&&typeof o.functionReference=="function"))return;return s}}async _callFunctionsAsNeeded(t){let n=[],s=[],r=this.params?.tools?.find(i=>i.functionDeclarations);if(r&&r.functionDeclarations){for(let o of t){let a=r.functionDeclarations.find(l=>l.name===o.name);if(a?.functionReference){let l=Promise.resolve(a.functionReference(o.args)).catch(c=>{let f=new d(u.ERROR,`Error in user-defined function "${a.name}": ${c.message}`);throw f.stack=c.stack,f});n.push({name:o.name,id:o.id,results:l}),s.push(l)}}await Promise.all(s);let i=[];for(let{name:o,id:a,results:l}of n){let c={name:o,response:await l};a&&(c.id=a),i.push({type:"functionResponse",functionResponse:c})}return i}else throw new d(u.REQUEST_ERROR,'No function declarations were provided in "tools".')}};var Fr=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],Br={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},nn={user:["model"],function:["model"],model:["user","function"],system:[]};function Hr(e){let t=null;for(let n of e){let{role:s,parts:r}=n;if(!t&&s!=="user")throw new d(u.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!Xt.includes(s))throw new d(u.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(Xt)}`);if(!Array.isArray(r))throw new d(u.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(r.length===0)throw new d(u.INVALID_CONTENT,"Each Content should have at least one part");let i={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,fileData:0,executableCode:0,codeExecutionResult:0};for(let a of r){if(a.type)i[a.type]+=1;else for(let l of["text","inlineData","functionCall","functionResponse","fileData","executableCode","codeExecutionResult"])l in a&&(i[l]+=1);"thought"in a&&a.thought&&(i.thought+=1),"thoughtSignature"in a&&a.thoughtSignature&&(i.thoughtSignature+=1)}let o=Br[s];for(let a of Fr)if(!o.includes(a)&&i[a]>0)throw new d(u.INVALID_CONTENT,`Content with role '${s}' can't contain '${a}' part`);if(t&&!nn[s].includes(t.role))throw new d(u.INVALID_CONTENT,`Content with role '${s}' can't follow '${t.role}'. Valid previous roles: ${JSON.stringify(nn)}`);t=n}}var tt=class extends et{constructor(t,n,s,r,i){super(t,r,i),this.model=n,this.chromeAdapter=s,this.params=r,this.requestOptions=i,r?.history&&(Hr(r.history),this._history=L(r.history)),this.params?.systemInstruction!=null&&(this.params={...this.params,systemInstruction:rt(this.params.systemInstruction)})}_formatRequest(t,n){return{safetySettings:this.params?.safetySettings,generationConfig:this.params?.generationConfig,tools:this.params?.tools,toolConfig:this.params?.toolConfig,systemInstruction:this.params?.systemInstruction,contents:[...this._history,...n,t]}}_callGenerateContent(t,n){return hn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(t,n){return fn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(t,n){return this._sendMessage(t,n)}async sendMessageStream(t,n){return this._sendMessageStream(t,n)}};async function Gr(e,t,n,s){n=Cr(n);let r="";if(e.backend.backendType===N.GOOGLE_AI){let o=Or(n,t);r=JSON.stringify(o)}else r=JSON.stringify(n);return(await st({model:t,task:"countTokens",apiSettings:e,stream:!1,singleRequestOptions:s},r)).json()}async function Vr(e,t,n,s,r){if(s?.mode===y.ONLY_ON_DEVICE)throw new d(u.UNSUPPORTED,"countTokens() is not supported for on-device models.");return Gr(e,t,n,r)}var nt=class extends Qe{constructor(t,n,s,r){super(t,n.model),this.chromeAdapter=r,this.generationConfig=n.generationConfig||{},jr(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=rt(n.systemInstruction),this.requestOptions=s||{}}async initializeDeviceModel(t){if(!this.chromeAdapter||this.chromeAdapter.mode===y.ONLY_IN_CLOUD)return;if(await this.chromeAdapter.downloadIfAvailable(t)===k.UNAVAILABLE){let s=new d(u.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(this.chromeAdapter.mode===y.ONLY_ON_DEVICE)throw s;g.debug(s.message)}await this.chromeAdapter.downloadPromise}async generateContent(t,n){let s=Ye(t);return hn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(t,n){let s=Ye(t),{stream:r,response:i}=await fn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:r,response:i}}startChat(t){return new tt(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...t},this.requestOptions)}async countTokens(t,n){let s=Ye(t);return Vr(this._apiSettings,this.model,s,this.chromeAdapter,{...this.requestOptions,...n})}};function jr(e){if(e.thinkingConfig?.thinkingBudget!=null&&e.thinkingConfig?.thinkingLevel)throw new d(u.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(e.responseSchema!=null&&e.responseJsonSchema!=null)throw new d(u.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((e.responseSchema!=null||e.responseJsonSchema!=null)&&e.responseMimeType!=="application/json"&&e.responseMimeType!=="text/x.enum")throw new d(u.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}var Wr="audio-processor",Ui=`
  class AudioProcessor extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.targetSampleRate = options.processorOptions.targetSampleRate;
      // 'sampleRate' is a global variable available inside the AudioWorkletGlobalScope,
      // representing the native sample rate of the AudioContext.
      this.inputSampleRate = sampleRate;
    }

    /**
     * This method is called by the browser's audio engine for each block of audio data.
     * Input is a single input, with a single channel (input[0][0]).
     */
    process(inputs) {
      const input = inputs[0];
      if (input && input.length > 0 && input[0].length > 0) {
        const pcmData = input[0]; // Float32Array of raw audio samples.
        
        // Simple linear interpolation for resampling.
        const resampled = new Float32Array(Math.round(pcmData.length * this.targetSampleRate / this.inputSampleRate));
        const ratio = pcmData.length / resampled.length;
        for (let i = 0; i < resampled.length; i++) {
          resampled[i] = pcmData[Math.floor(i * ratio)];
        }

        // Convert Float32 (-1, 1) samples to Int16 (-32768, 32767)
        const resampledInt16 = new Int16Array(resampled.length);
        for (let i = 0; i < resampled.length; i++) {
          const sample = Math.max(-1, Math.min(1, resampled[i]));
          if (sample < 0) {
            resampledInt16[i] = sample * 32768;
          } else {
            resampledInt16[i] = sample * 32767;
          }
        }
        
        this.port.postMessage(resampledInt16);
      }
      // Return true to keep the processor alive and processing the next audio block.
      return true;
    }
  }

  // Register the processor with a name that can be used to instantiate it from the main thread.
  registerProcessor('${Wr}', AudioProcessor);
`;function pn(e=ce(),t){e=se(e);let n=ae(e,j),s=t?.backend??new H,r=fr(s),i=n.getImmediate({identifier:r}),o=i.options;if(o){let a=t?.useLimitedUseAppCheckTokens,l=!!o.useLimitedUseAppCheckTokens;if(a!=null&&!!a!==l)throw new d(u.ALREADY_INITIALIZED,`getAI() has already been called for app "${e.name}" and this backend with useLimitedUseAppCheckTokens: ${l}. This option cannot be changed after the AI instance has been initialized. Pass the desired options to the first getAI() call for this app and backend, or omit useLimitedUseAppCheckTokens to reuse the existing instance.`);return i}return i.options={useLimitedUseAppCheckTokens:t?.useLimitedUseAppCheckTokens??!1},i}var zr=["mode","onDeviceParams","inCloudParams"];function mn(e,t,n){let s=t,r;if(s.mode){for(let a of Object.keys(t))zr.includes(a)||g.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${a}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);r=s.inCloudParams||{model:dr}}else r=t;if(!r.model)throw new d(u.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");let i=e.chromeAdapterFactory?.(s.mode,typeof window>"u"?void 0:window,s.onDeviceParams),o=new nt(e,r,n,i);return o._apiSettings.inferenceMode=s.mode,o}function qr(){M(new _(j,mr,"PUBLIC").setMultipleInstances(!0)),A(Yt,Je),A(Yt,Je,"esm2020")}qr();var Kr="gemini-3.5-flash-lite",Z=null,yn="",gn=new Map,ye=!1;async function W(e){if(ye){let t=new Error("A run is already in progress. Wait for it to finish.");throw t.code="busy",t}ye=!0;try{return await e()}finally{ye=!1}}function Wi(){return ye}function zi(e){let t=e.indexOf("{"),n=e.lastIndexOf("}");if(t<0||n<=t)throw new Error("No { \u2026 } block found in the config.");let s=e.slice(t,n+1);s=s.replace(/^\s*\/\/.*$/gm,""),s=s.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g,'$1"$2":'),s=s.replace(/'([^'\\]*)'/g,'"$1"'),s=s.replace(/,\s*}/g,"}");let r=JSON.parse(s);for(let i of["apiKey","projectId","appId"])if(!r[i])throw new Error(`Config is missing "${i}".`);return r}function qi(){return!!Z}function Ki(){return yn}function Yi(e,t){if(Z)return;self.FIREBASE_APPCHECK_DEBUG_TOKEN=t;let n=$e(e);Kt(n,{provider:new ue({getToken:()=>Promise.reject(new Error("Refraktor runs on the App Check debug token only."))}),isTokenAutoRefreshEnabled:!1}),Z=pn(n,{backend:new H}),yn=e.projectId}var z=y.ONLY_ON_DEVICE,Yr=y.PREFER_ON_DEVICE;function q(e,t,n,s){if(!Z)throw new Error("Hybrid setup is not saved yet.");let r=e+"|"+t,i=gn.get(r);if(!i){let o={mode:e,onDeviceParams:n?{promptOptions:{responseConstraint:n}}:{}};e!==z&&(o.inCloudParams={model:Kr,generationConfig:s||{}}),i=mn(Z,o),gn.set(r,i)}return i}var ct=class extends Error{constructor(t){super("Gemini Nano isn\u2019t available on this machine ("+t+"), so this request was not sent anywhere. Refraktor only reads your words on device."),this.code="device-unavailable",this.availability=t}};async function ut(){let e=await bn();if(e!=="available")throw new ct(e)}async function bn(){if(typeof self.LanguageModel>"u")return"no-prompt-api";try{return await self.LanguageModel.availability()}catch(e){return"error: "+(e.message||e)}}function Ji(e){return W(async()=>{await q(z,"__download__",null).initializeDeviceModel(n=>e&&e(n))})}function Jr(e,t,n){let s=e.map(r=>`- ${r.name}: ${(r.description||"").replace(/\s+/g," ").trim()}`).join(`
`);return`You choose which tool a web page agent should call${n?` on ${n}`:""}.
Tools:
${s}

User request: ${t}

Answer with exactly one tool name from the list.`}function _n(e){let t=(e||"").trim();try{let n=JSON.parse(t);typeof n=="string"&&(t=n)}catch{}return t.replace(/^["'`]+|["'`]+$/g,"").trim()}function Xi(e,t,n){return W(async()=>{let s=e.map(f=>f.name);if(s.length===0)throw new Error("This page has no tools to pick from.");await ut();let r=q(z,"pick:"+JSON.stringify(s),{type:"string",enum:s}),i=performance.now(),o=await r.generateContent(Jr(e,t,n)),a=Math.round(performance.now()-i),l=o.response.text(),c=_n(l);return{tool:s.includes(c)?c:null,raw:l,source:o.response.inferenceSource,ms:a}})}function lt(e){if(!e||typeof e!="object"||Array.isArray(e))return{type:"string"};let t={};for(let n of["type","description","enum","minimum","maximum","minLength","maxLength","minItems","maxItems"])n in e&&(t[n]=e[n]);if(Array.isArray(t.type)&&(t.type=t.type.find(n=>n!=="null")||"string"),e.properties&&typeof e.properties=="object"){t.type="object",t.properties={};for(let[n,s]of Object.entries(e.properties))t.properties[n]=lt(s);t.required=Array.isArray(e.required)?e.required.filter(n=>n in t.properties):[],t.additionalProperties=!1}return e.items&&(t.type="array",t.items=lt(e.items)),!t.type&&!t.enum&&(t.type="string"),t}function Qi(e){let t=e&&e.inputSchema&&e.inputSchema.properties;return!!(t&&Object.keys(t).length>0)}function Xr(e,t){return`A web page tool is about to be called.
Tool: ${e.name}: ${(e.description||"").replace(/\s+/g," ").trim()}
User request: ${t}

Return the tool's arguments as a JSON object. Take the values from the user's request. When a field has a fixed list of values, pick the one that matches what the user asked for.`}function Zi(e,t){return W(async()=>{let n=lt(e.inputSchema);await ut();let s=q(z,"args:"+e.name+":"+JSON.stringify(n),n),r=performance.now(),i=await s.generateContent(Xr(e,t)),o=Math.round(performance.now()-r),a=i.response.text(),l=null;try{let c=JSON.parse(a);c&&typeof c=="object"&&!Array.isArray(c)&&(l=c)}catch{}return{args:l,raw:a,source:i.response.inferenceSource,ms:o}})}function eo(e,t){return(e&&e.inputSchema&&Array.isArray(e.inputSchema.required)?e.inputSchema.required:[]).filter(s=>t==null||t[s]===void 0||t[s]===null||t[s]==="")}function to(){return W(async()=>{let e={promptApiInPanel:typeof self.LanguageModel<"u",availability:await bn(),source:null,ms:null,answer:null,error:null};if(e.availability!=="available")return e;try{let t=q(z,"gate",{type:"string",enum:["ready"]}),n=performance.now(),s=await t.generateContent("Reply with the single word: ready");e.ms=Math.round(performance.now()-n),e.source=s.response.inferenceSource,e.answer=_n(s.response.text())}catch(t){e.error=t.message||String(t)}return e})}function Qr(e,t){let n=e&&e.inputSchema&&e.inputSchema.properties||{},s=e&&e.inputSchema&&Array.isArray(e.inputSchema.required)?e.inputSchema.required:[];return Object.keys(t||{}).filter(r=>{if(s.includes(r))return!1;let i=t[r];return i==null||i===""?!1:r in n||Object.keys(n).length===0})}function En(e){let t=typeof e=="string"?e:JSON.stringify(e);return JSON.stringify(t.length>200?t.slice(0,200)+"\u2026":t)}function Zr(e,t,n,s,r,i){let o=e.inputSchema&&e.inputSchema.properties||{},a=Object.keys(n).filter(c=>!s.includes(c)).map(c=>`${c}=${En(n[c])}`).join(", "),l=s.map(c=>{let f=r&&r[c]?`came from the user's ${r[c]}, not from what they said`:"filled in by the agent from the request",h=o[c]&&o[c].description?` The site says this field is: ${o[c].description}`:"";return`- ${c} = ${En(n[c])} (${f}).${h}`}).join(`
`);return`You check an AI agent's draft before it is sent to a website. Only what the user's request calls for should be sent.
The user asked: ${JSON.stringify(t)}
The agent is about to call: ${e.name}: ${(e.description||"").replace(/\s+/g," ").trim()}
`+(a?`Already decided: ${a}
`:"")+`Fields to check:
${l}

For each field to check, answer "needed" if the user asked for it, or if the request can't be done correctly without it. Otherwise answer "not_needed". Give a one-sentence reason in "${i}".`}function no(e,t,n,s){return W(async()=>{let r=Qr(e,n);if(r.length===0)return{checked:[],verdicts:{},flagged:[],reason:"",raw:"",source:null,ms:0};await ut();let i=r.includes("reason")?"_reason":"reason",o={[i]:{type:"string",maxLength:240}};for(let O of r)o[O]={type:"string",enum:["needed","not_needed"]};let a={type:"object",properties:o,required:[i,...r],additionalProperties:!1},l=q(z,"critic:"+JSON.stringify(a),a),c=performance.now(),f=await l.generateContent(Zr(e,t,n,r,s,i)),h=Math.round(performance.now()-c),m=f.response.text(),b=null;try{b=JSON.parse(m)}catch{}let G={};for(let O of r){let be=b&&typeof b=="object"?b[O]:void 0;(be==="needed"||be==="not_needed")&&(G[O]=be)}if(Object.keys(G).length!==r.length){let O=new Error("The check gave an answer it couldn\u2019t read: "+JSON.stringify(m).slice(0,200));throw O.code="critic-unreadable",O}return{checked:r,verdicts:G,flagged:r.filter(O=>G[O]==="not_needed"),reason:b&&typeof b[i]=="string"?b[i]:"",raw:m,source:f.response.inferenceSource,ms:h}})}function so(e,t){return W(async()=>{if(!e||e.length===0)throw new Error("This page has no tools to read options from.");let n=e.map(o=>`- ${o.name}: ${(o.description||"").replace(/\s+/g," ").trim()}`).join(`
`),s=q(Yr,"compare",null,{}),r=performance.now(),i=await s.generateContent(`Here is what the web page${t?` ${t}`:""} publishes about its tools:
${n}

In two short lines, compare the checkout options it describes (for example pickup and delivery): what each costs and how long it takes. Use only what the page says. If it lists no options, say so in one line.`);return{text:i.response.text().trim(),source:i.response.inferenceSource,ms:Math.round(performance.now()-r)}})}export{ct as DeviceUnavailable,z as PRIVATE,Yr as PUBLIC,Yi as boot,so as compareOptions,lt as constraintFromSchema,no as critique,bn as deviceAvailability,to as deviceCheck,Ji as downloadDeviceModel,Qr as fieldsToCheck,Zi as fillArgs,qi as isReady,Wi as isRunning,eo as missingRequired,_n as normalizePick,zi as parseConfig,Xi as pickTool,Ki as readyProject,Qi as toolTakesArgs};
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
firebase/app/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
