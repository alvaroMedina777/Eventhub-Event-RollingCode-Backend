export async function enviarCorreo({ destinatario, asunto, html }) { 

    const apiKey = process.env.BREVO_API_KEY;
    const remitente = process.env.EMAIL_REMITENTE;

    if (!apiKey || !remitente) {
        throw new Error('Faltan las variables de entorno BREVO_API_KEY o EMAIL_REMITENTE');
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', { 
        method: 'POST',
        signal: AbortSignal.timeout(15000),// 15 segundos de timeout 
        headers: { 
        accept: 'application/json', 
        'api-key': apiKey, 
        'content-type': 'application/json', 
        }, 
        body: JSON.stringify({ 
        sender: { 
            name: 'TICKETO', 
            email: remitente, 
        }, 
        to: [{ email: destinatario }], 
        subject: asunto, 
        htmlContent: html, 
        }), 
}); 
 
  if (!response.ok) { 
    const errorDetalle = await response.text(); 
    throw new Error(`Error al enviar correo (${response.status}): ${errorDetalle}`); 
  } 
 
  return await response.json(); 
} 