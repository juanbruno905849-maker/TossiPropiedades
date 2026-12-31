module.exports = async (req, res) => {
  const url = "https://tossipropiedade86.kitepropcrm.com/site/properties/626507/alquiler-1-ambiente-almagro";

  try {
    const respuesta = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "text/html"
      }
    });

    const html = await respuesta.text();

    res.status(200).json({
      estado: respuesta.status,
      acceso: respuesta.ok,
      caracteres: html.length,
      contieneFicha: html.includes("RealEstateListing"),
      contieneFotos: html.includes("static.kiteprop.com"),
      titulo: html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1] || "No encontrado"
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};
