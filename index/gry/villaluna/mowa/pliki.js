/* Z czego składa się głos na żywo: model Supertonic 3 (wersja int8 z sherpa-onnx, pociętą na kawałki udostępnia paczka
   @3sln/donki-lle-voice-multi) i silnik onnxruntime-web. Każdy kawałek ma tu swoją sumę SHA-256: gdy pobrany plik się z nią
   nie zgadza, gra go odrzuca. Wpis: [część modelu, plik, liczba bajtów, suma]. Licencje: mowa/LICENCJA.md */
export const ADRES=p=>p==='ort'?'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm':(([a,b])=>`https://cdn.jsdelivr.net/npm/@3sln/donki-lle-voice-multi${a==='1'?'':'-'+a}@0.1.1/c/${b}.js`)(p.split('/'));
export const PLIKI=[
  ['duration_predictor','1/000',3700147,'c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db'],
  ['text_encoder','1/001',9437184,'a55a55ce95a718f91d1180f3e7adebbd2aa77ee19b32939be62a694802df4b0d'],
  ['text_encoder','1/002',9437184,'3078abb28a5d23be9ab21067024a5aef3b9554afe87d9cc409f4868246a25a63'],
  ['text_encoder','1/003',9437184,'3c1c1208fac3c000b193f3ebab2f3dfd08d5fc6d26d6f280de20a0e8310338ef'],
  ['text_encoder','1/004',8104598,'257592088d0fdc1bb2196d92715c3b770fe815d9e2a9849177186f9ae1fac596'],
  ['vector_estimator','1/005',9437184,'2b1089034d19aacaaae2479bd62de348f067f30cf3cfd37c9d7b35438d8c1297'],
  ['vector_estimator','1/006',9437184,'b13883430b9563ebb75f3b50ce5b82bc8d66fa73994d20a6bc298c999e749401'],
  ['vector_estimator','1/007',9437184,'a3a0d1013ad7fe0a616ea2d1016905fb60e0a1436c5f4dd5038fec273ef51cbf'],
  ['vector_estimator','2/000',9437184,'051f96798f9d9a5aec68c7236ed29043c71b923f574584c54796a8b8b50ab6be'],
  ['vector_estimator','2/001',9437184,'9debb62bd7f6e53aea29d1db5d9604d8d65a5b956140d00645e26c70e298dd00'],
  ['vector_estimator','2/002',9437184,'2d68dc98d27968d173ef1150337eeb0553699be3684e4653881253fa89e2ede8'],
  ['vector_estimator','2/003',9437184,'cd741fd34707b212c1e6c4211ffac102e5bea39c45bdc806456a4a36c165929d'],
  ['vector_estimator','2/004',9437184,'d1750fe3e5f296d7e95fe964489ef122a587a1ff44101013c4e21bb2491f4c68'],
  ['vector_estimator','2/005',2903361,'358a32ccc855ddef1f92896a78fb2bdec79b0a0ac3d9bdf37d72c000c2047a74'],
  ['vocoder','2/006',9437184,'be6e735934433091ead49b287fdb38bb0a2cdf4afbe74cd3414a9cfc26bb953b'],
  ['vocoder','2/007',9437184,'5f6c620e87b44bd12a01a4b3ba639b35a32491557fc5ec801ceec43da5491f7b'],
  ['vocoder','3/000',7116705,'c96d3e607c18021fda5eb20b977d6052d3bf98de0bd1cc342dccfbfff2a59fa8'],
  ['unicode_indexer','3/002',262144,'8402ca48e5189a8950138580b0fff64db6f072f24ac07cd54ba8b2fbb9883b30'],
  ['voice','3/003',517168,'67d5209b0ee8ce6c74105ffbe12fe6a7628aea3b4ba2fcb308a4a67938a93ce8'],
  ['wasm','ort',14848852,'4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d']
];
export const RAZEM=PLIKI.reduce((s,p)=>s+p[2],0);
