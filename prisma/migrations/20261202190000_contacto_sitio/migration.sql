-- YouTube, LinkedIn y WhatsApp editables desde el panel.
ALTER TABLE "ConfiguracionSitio" ADD COLUMN "youtubeUrl" TEXT NOT NULL DEFAULT 'https://www.youtube.com/@TalksPortuarios';
ALTER TABLE "ConfiguracionSitio" ADD COLUMN "linkedinUrl" TEXT NOT NULL DEFAULT 'https://www.linkedin.com/company/talks-portuarios/';
ALTER TABLE "ConfiguracionSitio" ADD COLUMN "whatsappNumero" TEXT NOT NULL DEFAULT '+51 997 000 170';
ALTER TABLE "ConfiguracionSitio" ADD COLUMN "whatsappUrl" TEXT NOT NULL DEFAULT 'https://wa.me/message/CT2HK4NK3NHZE1';
