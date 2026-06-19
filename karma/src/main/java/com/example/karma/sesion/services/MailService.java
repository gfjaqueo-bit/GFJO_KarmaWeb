package com.example.karma.sesion.services;

import com.example.karma.sesion.models.entities.Sesion;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void enviarConfirmacionSesion(Sesion sesion) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(sesion.getPaciente().getEmail());
            helper.setSubject("Confirmación de sesión — Karma: Tu Refugio Emocional");

            String nombrePaciente = sesion.getPaciente().getPriNombreUsuario() + " " + sesion.getPaciente().getPriApellidoUsuario();
            String nombreEspecialista = sesion.getEspecialista().getUsuario().getPriNombreUsuario()
                    + " " + sesion.getEspecialista().getUsuario().getPriApellidoUsuario();
            String servicio = sesion.getEspecialistaServicio().getServicio().getNombre();
            String fecha = sesion.getBloqueHorario().getFecha().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            String horaInicio = sesion.getBloqueHorario().getHoraInicio().format(DateTimeFormatter.ofPattern("HH:mm"));
            String horaFin = sesion.getBloqueHorario().getHoraFin().format(DateTimeFormatter.ofPattern("HH:mm"));
            String precio = sesion.getPrecioFinal().toPlainString() + " CLP";

            String htmlContent = buildEmailHtml(nombrePaciente, nombreEspecialista, servicio, fecha, horaInicio, horaFin, precio);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Correo de confirmación enviado a: {}", sesion.getPaciente().getEmail());
        } catch (MessagingException e) {
            log.error("Error al enviar correo de confirmación: {}", e.getMessage());
        }
    }

    private String buildEmailHtml(String paciente, String especialista, String servicio,
                                   String fecha, String horaInicio, String horaFin, String precio) {
        return """
                <!DOCTYPE html>
                <html lang="es">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <style>
                    body { font-family: 'Lato', Arial, sans-serif; background-color: #F7F3EE; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 40px auto; background: #FDFAF7; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(61,53,48,0.12); }
                    .header { background-color: #2C3E2D; padding: 32px; text-align: center; }
                    .header h1 { color: #FDFAF7; font-family: Georgia, serif; font-size: 28px; margin: 0; }
                    .header p { color: #A8C5A0; margin: 8px 0 0 0; font-size: 14px; }
                    .body { padding: 32px; }
                    .greeting { font-size: 18px; color: #3D3530; margin-bottom: 16px; }
                    .detail-card { background: #EDE8E0; border-radius: 8px; padding: 20px; margin: 20px 0; }
                    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #D4C9BC; }
                    .detail-row:last-child { border-bottom: none; font-weight: bold; }
                    .detail-label { color: #7A6E68; font-size: 14px; }
                    .detail-value { color: #3D3530; font-size: 14px; font-weight: 600; }
                    .badge { background-color: #6B8F71; color: #fff; padding: 4px 12px; border-radius: 9999px; font-size: 12px; }
                    .footer { background-color: #2C3E2D; padding: 24px; text-align: center; }
                    .footer p { color: #A8C5A0; font-size: 12px; margin: 4px 0; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>Karma</h1>
                      <p>Tu Refugio Emocional</p>
                    </div>
                    <div class="body">
                      <p class="greeting">Hola, <strong>%s</strong></p>
                      <p style="color: #7A6E68;">Tu sesión ha sido agendada exitosamente. Aquí tienes los detalles:</p>
                      <div class="detail-card">
                        <div class="detail-row">
                          <span class="detail-label">Especialista</span>
                          <span class="detail-value">%s</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">Servicio</span>
                          <span class="detail-value">%s</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">Fecha</span>
                          <span class="detail-value">%s</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">Horario</span>
                          <span class="detail-value">%s — %s</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">Precio</span>
                          <span class="detail-value">$%s</span>
                        </div>
                        <div class="detail-row">
                          <span class="detail-label">Estado</span>
                          <span class="badge">PENDIENTE</span>
                        </div>
                      </div>
                      <p style="color: #7A6E68; font-size: 14px;">Si necesitas cancelar o modificar tu sesión, puedes hacerlo desde tu panel de usuario con al menos 24 horas de anticipación.</p>
                    </div>
                    <div class="footer">
                      <p><strong style="color: #FDFAF7;">Karma: Tu Refugio Emocional</strong></p>
                      <p>Av. Providencia 1234, Providencia, Santiago, Chile</p>
                      <p>📧 karma.refugio.emocional@gmail.com</p>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(paciente, especialista, servicio, fecha, horaInicio, horaFin, precio);
    }
}
