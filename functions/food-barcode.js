function reply(payload,status=200) {
  return Response.json(payload,{status,headers:{
    "Cache-Control":status===200?"public, max-age=3600":"no-store",
    "X-Content-Type-Options":"nosniff",
  }});
}

export function onRequestGet({request}) {
  const code=new URL(request.url).searchParams.get("code")??"";
  if(!/^(?:\d{8}|\d{12,14})$/.test(code))return reply({error:"Inserisci un codice a barre valido."},400);
  const checksum=code.slice(0,-1).split("").reverse().reduce((sum,digit,index)=>sum+Number(digit)*(index%2?1:3),0);
  if((checksum+Number(code.at(-1)))%10!==0)return reply({error:"Controlla le cifre del codice a barre."},400);
  const url=new URL("https://world.openfoodfacts.org/api/v2/product/"+code+".json");
  url.searchParams.set("fields","product_name_it,product_name,brands,nutriments");
  return new Response(null,{status:307,headers:{Location:url.href,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
}
