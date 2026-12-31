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
      funciona: respuesta.ok,
      caracteres: html.length,
      contenido: html.slice(0, 300)
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};
