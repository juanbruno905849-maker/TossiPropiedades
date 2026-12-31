
const BASE = "https://tossipropiedade86.kitepropcrm.com";
const LISTADO = BASE + "/site/properties";

function buscarFicha(obj) {
  if (!obj || typeof obj !== "object") return null;

  if (
    obj["@type"] === "RealEstateListing" ||
    (Array.isArray(obj["@type"]) &&
      obj["@type"].includes("RealEstateListing"))
  ) return obj;

  for (const valor of Object.values(obj)) {
    const encontrada = buscarFicha(valor);
    if (encontrada) return encontrada;
  }

  return null;
}

function extraerFicha(html) {
  const scripts = html.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi
  ) || [];

  for (const script of scripts) {
    const contenido = script
      .replace(/^<script[^>]*>/i, "")
      .replace(/<\/script>$/i, "");

    try {
      const ficha = buscarFicha(JSON.parse(contenido));
      if (ficha) return ficha;
    } catch (e) {}
  }

  return null;
}

module.exports = async (req, res) => {
  try {
   const respuesta = await fetch(LISTADO, {
  headers: {
    "User-Agent": "Mozilla/5.0",
    "Accept": "text/html"
  }
});
    if (!respuesta.ok) throw new Error("No se pudo consultar KiteProp");

    const html = await respuesta.text();

    const enlaces = [
      ...html.matchAll(
        /href=["']([^"']*\/site\/properties\/\d+\/[^"']*)["']/gi
      )
    ];

    const urls = [...new Set(
      enlaces.map(m => new URL(m[1], BASE).href)
    )];

    const propiedades = [];

    for (const url of urls) {
      try {
        const pagina = await fetch(url);
        if (!pagina.ok) continue;

        const contenido = await pagina.text();
        const ficha = extraerFicha(contenido);
        if (!ficha) continue;

        const oferta = Array.isArray(ficha.offers)
          ? ficha.offers[0]
          : ficha.offers || {};

        propiedades.push({
          titulo: ficha.name || "",
          descripcion: ficha.description || "",
          url: ficha.url || url,
          fotos: Array.isArray(ficha.image)
            ? ficha.image
            : ficha.image ? [ficha.image] : [],
          precio: oferta.price || "",
          moneda: oferta.priceCurrency || "",
          direccion: ficha.about?.address?.streetAddress || "",
          superficie: ficha.about?.floorSize?.value || ""
        });
      } catch (e) {}
    }

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.status(200).json({
      cantidad: propiedades.length,
      propiedades
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
