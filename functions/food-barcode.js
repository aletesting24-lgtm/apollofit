function reply(payload,status=200) {
  return Response.json(payload,{status,headers:{
    "Cache-Control":status===200?"public, max-age=3600":"no-store",
    "X-Content-Type-Options":"nosniff",
  }});
}

function nutritionValue(value,max) {
  return typeof value==="number"&&value>=0&&value<=max?value:null;
}

export async function onRequestGet({request}) {
  const code=new URL(request.url).searchParams.get("code")??"";
  if(!/^(?:\d{8}|\d{12,14})$/.test(code))return reply({error:"Inserisci un codice a barre valido."},400);
  const checksum=code.slice(0,-1).split("").reverse().reduce((sum,digit,index)=>sum+Number(digit)*(index%2?1:3),0);
  if((checksum+Number(code.at(-1)))%10!==0)return reply({error:"Controlla le cifre del codice a barre."},400);
  const url=new URL("https://world.openfoodfacts.org/api/v2/product/"+code+".json");
  url.searchParams.set("fields","product_name_it,product_name,brands,nutriments");
  try {
    const response=await fetch(url,{
      headers:{"User-Agent":"ApolloFit/1.0 (https://apollofit.pages.dev)","Accept":"application/json"},
      signal:AbortSignal.timeout(7500),redirect:"error",cf:{cacheEverything:true,cacheTtlByStatus:{"200":3600,"404":120,"500-599":0}},
    });
    if(response.status===404)return reply({error:"Prodotto assente dal catalogo."},404);
    if(!response.ok)return reply({error:"Catalogo momentaneamente non disponibile."},502);
    const found=await response.json(), product=found.product;
    if(!product)return reply({error:"Prodotto assente dal catalogo."},404);
    const name=String(product.product_name_it||product.product_name||"Prodotto "+code).trim().slice(0,100);
    const brand=typeof product.brands==="string"?product.brands.trim().slice(0,80):"";
    const nutrients=product.nutriments??{};
    const kcal=nutritionValue(nutrients["energy-kcal_100g"],1000);
    const kj=nutritionValue(nutrients["energy-kj_100g"],4184);
    const values=[kcal??(kj===null?null:Math.round(kj/4.184)),
      ...["proteins","carbohydrates","fat","fiber"].map(key=>nutritionValue(nutrients[key+"_100g"],100))];
    return reply({code,name,brand,values});
  } catch {
    return reply({error:"Catalogo momentaneamente non disponibile."},502);
  }
}
