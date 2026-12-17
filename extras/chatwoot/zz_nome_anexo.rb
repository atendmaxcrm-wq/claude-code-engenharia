# frozen_string_literal: true

# NOME CERTO DO ANEXO RECEBIDO PELA API OFICIAL DA META
# A Meta manda Content-Disposition "filename=...;filename*=..." e o Chatwoot gravava "arquivo.pdf;filename*=",
# que o navegador baixa como "arquivo.pdf-filename_=" e o Windows nao abre. Aqui: usa o "filename" do webhook
# (vem com acento certo) ou limpa o nome. Erro aqui nunca impede a mensagem: loga e segue.

module NomeAnexo
  def self.limpar(nome)
    n = nome.to_s.sub(/;\s*filename\*?=.*\z/im, '').strip
    n = n.delete_prefix('"').delete_suffix('"').strip
    n.presence
  end

  def self.escolher(original, do_webhook)
    do_webhook = do_webhook.to_s.tr("\\/", '__').strip
    return do_webhook if do_webhook.present? && File.extname(do_webhook).present?

    limpo = limpar(original)
    return limpo if limpo.present? && File.extname(limpo).present?

    do_webhook.presence || limpo || original
  end

  private

  def download_attachment_file(attachment_payload)
    arquivo = super
    return arquivo if arquivo.blank? || !arquivo.respond_to?(:original_filename)

    begin
      original = arquivo.original_filename
      do_webhook = attachment_payload.respond_to?(:[]) ? (attachment_payload[:filename] || attachment_payload['filename']) : nil
      nome = NomeAnexo.escolher(original, do_webhook)
      if nome.present? && nome != original
        arquivo.define_singleton_method(:original_filename) { nome }
        Rails.logger.info("[nome_anexo] #{original.inspect} -> #{nome.inspect}")
      end
    rescue StandardError => e
      Rails.logger.error("[nome_anexo] erro #{e.class}: #{e.message}")
    end
    arquivo
  end
end

Rails.application.config.to_prepare do
  alvo = Whatsapp::IncomingMessageWhatsappCloudService
  alvo.prepend(NomeAnexo) unless alvo < NomeAnexo
  Rails.logger.info('[nome_anexo] ativo (rev1)')
end
