if (new URLSearchParams(location.search).get("app")==="proteine") {
  document.querySelector('link[rel="manifest"]').href="/proteine.webmanifest";
  document.title="Apollo Proteine";
  window.apolloProteinEntry=true;
}
