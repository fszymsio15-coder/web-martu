/**
 * Aviso de WhatsApp vía CallMeBot (https://www.callmebot.com/blog/free-api-whatsapp-messages/).
 *
 * Requiere dos variables de entorno, SOLO del lado del servidor (sin el
 * prefijo NEXT_PUBLIC_, para que nunca lleguen al navegador):
 *
 *   CALLMEBOT_TELEFONO   -> el número al que llega el aviso, con código de
 *                           país y sin "+" ni espacios (ej: "5491141442208")
 *   CALLMEBOT_APIKEY     -> la apikey que te manda el bot de CallMeBot la
 *                           primera vez que le escribís
 *
 * Nunca tira una excepción hacia arriba: un aviso de WhatsApp que falla no
 * tiene que romper la reserva del turno. Si algo sale mal, queda logueado
 * en la consola del servidor y listo.
 */
export async function avisarWhatsapp(mensaje: string): Promise<void> {
  const telefono = process.env.CALLMEBOT_TELEFONO;
  const apikey = process.env.CALLMEBOT_APIKEY;

  if (!telefono || !apikey) {
    console.warn(
      "avisarWhatsapp: faltan CALLMEBOT_TELEFONO / CALLMEBOT_APIKEY, no se manda el aviso.",
    );
    return;
  }

  const url =
    `https://api.callmebot.com/whatsapp.php` +
    `?phone=${encodeURIComponent(telefono)}` +
    `&text=${encodeURIComponent(mensaje)}` +
    `&apikey=${encodeURIComponent(apikey)}`;

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      console.error(
        `avisarWhatsapp: CallMeBot respondió ${respuesta.status} ${respuesta.statusText}`,
      );
    }
  } catch (error) {
    console.error("avisarWhatsapp: no se pudo contactar a CallMeBot", error);
  }
}
