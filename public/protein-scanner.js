const barcodeLibrary={
  url:"https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js",
  integrity:"sha384-ylLhng89kD62+PVK1cjm4rAYg69zDlGrbbSfAE2Eb8Xqf8RoAQCMcRoUXZh7pAPC",
};
let barcodeLibraryLoad, barcodeSession;

function barcodeDialogHtml() {
  return '<dialog id="barcode-dialog" class="barcode-dialog" aria-labelledby="barcode-title" onclose="stopBarcodeCamera()">'+
    '<h3 id="barcode-title">Scansiona il codice a barre</h3>'+
    '<video id="barcode-video" autoplay muted playsinline hidden aria-label="Anteprima fotocamera"></video>'+
    '<p id="barcode-status" role="status">Inquadra le barre oppure digita il codice sulla confezione.</p>'+
    '<form onsubmit="findBarcodeFromForm(event)"><label>Codice a barre<input type="text" name="code" inputmode="numeric" pattern="[0-9]{8,14}" maxlength="14" required></label>'+
    '<div class="nutrition-actions"><button type="submit" class="btn primary">Cerca codice</button>'+
    '<button type="button" class="btn" onclick="closeBarcodeScanner()">Chiudi</button></div></form></dialog>';
}

function loadBarcodeReader() {
  if(window.ZXingBrowser)return Promise.resolve(window.ZXingBrowser);
  if(!barcodeLibraryLoad)barcodeLibraryLoad=new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src=barcodeLibrary.url;
    script.integrity=barcodeLibrary.integrity;
    script.crossOrigin="anonymous";
    script.onload=()=>window.ZXingBrowser?resolve(window.ZXingBrowser):reject(new Error("Lettore non disponibile"));
    script.onerror=()=>{script.remove();reject(new Error("Lettore non disponibile"));};
    document.head.append(script);
  }).catch(error=>{barcodeLibraryLoad=null;throw error;});
  return barcodeLibraryLoad;
}

function stopBarcodeCamera() {
  const session=barcodeSession;
  barcodeSession=null;
  if(!session)return;
  clearTimeout(session.timer);
  session.controls?.stop();
  session.stream?.getTracks().forEach(track=>track.stop());
  if(session.video){session.video.srcObject=null;session.video.hidden=true;}
}

function closeBarcodeScanner() {
  stopBarcodeCamera();
  document.getElementById("barcode-dialog")?.close();
}

async function openBarcodeScanner(startCamera) {
  const dialog=document.getElementById("barcode-dialog");
  if(!dialog)return;
  if(!dialog.open)dialog.showModal();
  if(!startCamera)return;
  const status=dialog.querySelector("#barcode-status");
  const session={video:dialog.querySelector("video")};
  barcodeSession=session;
  try {
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    if(barcodeSession!==session){stream.getTracks().forEach(track=>track.stop());return;}
    session.stream=stream;
    session.video.srcObject=stream;
    session.video.hidden=false;
    status.textContent="Inquadra il codice a barre tenendolo fermo.";
    await session.video.play();
    const desired=["ean_8","ean_13","upc_a","itf"];
    const supported=typeof window.BarcodeDetector==="function"?await BarcodeDetector.getSupportedFormats().catch(()=>[]):[];
    const formats=desired.filter(format=>supported.includes(format));
    if(barcodeSession!==session)return;
    if(formats.length) {
      const detect=new BarcodeDetector({formats});
      const scan=async()=>{
        if(barcodeSession!==session)return;
        try {
          const result=(await detect.detect(session.video)).find(item=>validRetailCode(item.rawValue));
          if(barcodeSession!==session)return;
          if(result){lookupBarcode(result.rawValue);return;}
          session.timer=setTimeout(scan,150);
        } catch { if(barcodeSession===session)startFallbackBarcodeReader(session).catch(()=>barcodeCameraError(session)); }
      };
      scan();
      return;
    }
    await startFallbackBarcodeReader(session);
  } catch { barcodeCameraError(session); }
}

function validRetailCode(code) {
  if(!/^(?:\d{8}|\d{12,14})$/.test(code))return false;
  const sum=code.slice(0,-1).split("").reverse().reduce((total,digit,index)=>total+Number(digit)*(index%2?1:3),0);
  return (sum+Number(code.at(-1)))%10===0;
}

async function startFallbackBarcodeReader(session) {
  const library=await loadBarcodeReader();
  if(barcodeSession!==session)return;
  const reader=new library.BrowserMultiFormatReader();
  const controls=await reader.decodeFromVideoElement(session.video,result=>{
    if(barcodeSession===session&&result&&validRetailCode(result.getText()))lookupBarcode(result.getText());
  });
  if(barcodeSession===session)session.controls=controls;
  else controls.stop();
}

function barcodeCameraError(session) {
  if(barcodeSession!==session)return;
  stopBarcodeCamera();
  const status=document.getElementById("barcode-status");
  if(status)status.textContent="Fotocamera non disponibile. Consenti l’accesso o digita le cifre della confezione.";
}

async function lookupBarcode(code) {
  const dialog=document.getElementById("barcode-dialog");
  if(!dialog?.open)return;
  const status=dialog.querySelector("#barcode-status");
  if(!validRetailCode(code)){status.textContent="Controlla le cifre del codice a barre.";return;}
  stopBarcodeCamera();
  const button=dialog.querySelector('button[type="submit"]');
  if(button.disabled)return;
  button.disabled=true;
  dialog.querySelector("input").value=code;
  status.textContent="Cerco il prodotto nel catalogo.";
  try {
    const response=await fetch("/food-barcode?code="+encodeURIComponent(code),{
      signal:AbortSignal.timeout(10000),credentials:"omit",headers:{"X-User-Agent":"ApolloFit/1.0 (https://apollofit.pages.dev)"},
    });
    const data=await response.json();
    if(!dialog.isConnected||!dialog.open)return;
    if(response.status===404||data.status===0){status.textContent="Prodotto assente dal catalogo.";return;}
    if(!response.ok||!data.product){status.textContent=data.error||"Prodotto non disponibile.";return;}
    closeBarcodeScanner();
    selectScannedProtein(barcodeProduct(code,data.product));
  } catch {
    if(dialog.isConnected&&dialog.open)status.textContent="Ricerca non riuscita. Riprova con una connessione attiva.";
  } finally { button.disabled=false; }
}

function barcodeProduct(code,product) {
  const name=String(product.product_name_it||product.product_name||"Prodotto "+code).trim().slice(0,100);
  const brand=typeof product.brands==="string"?product.brands.trim().slice(0,80):"";
  const nutrients=product.nutriments??{};
  const nutrient=(key,max)=>{
    const value=nutrients[key+"_100g"];
    return typeof value==="number"&&value>=0&&value<=max?value:null;
  };
  const kj=nutrient("energy-kj",4184);
  const kcal=nutrient("energy-kcal",1000)??(kj===null?null:Math.round(kj/4.184));
  return {code,name,brand,values:[kcal,...["proteins","carbohydrates","fat","fiber"].map(key=>nutrient(key,100))]};
}

function findBarcodeFromForm(event) {
  event.preventDefault();
  lookupBarcode(new FormData(event.currentTarget).get("code").trim());
}

document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"&&barcodeSession)closeBarcodeScanner();
});
