# frozen_string_literal: true

# CONTATO UNICO COM OU SEM O 9o DIGITO (Brasil)
# Numero BR antigo chega do WhatsApp SEM o 9; se o contato ja existe COM o 9 em outra caixa, o Chatwoot
# criava um 2o contato. Aqui: telefone exato nao achou -> tenta a variante; achou UM contato -> usa ele.
# Nao muda o telefone de ninguem. Erro aqui nunca impede a mensagem: loga e segue o Chatwoot puro.
# Contas: env CHATWOOT_CONTATO_9_CONTAS="3,13" (vazio = todas).

module Contato9Digito
  CONTAS = ENV['CHATWOOT_CONTATO_9_CONTAS'].to_s.split(',').map(&:to_i).freeze

  def self.variante(fone)
    d = fone.to_s.gsub(/\D/, '')
    return nil unless d.start_with?('55')
    if d.length == 13 && d[4] == '9'
      "+#{d[0, 4]}#{d[5..]}"
    elsif d.length == 12 && %w[6 7 8 9].include?(d[4])
      "+#{d[0, 4]}9#{d[4..]}"
    end
  end

  private

  def find_contact_by_phone_number(phone_number)
    contato = super
    return contato if contato || phone_number.blank? || (CONTAS.any? && !CONTAS.include?(account.id))

    outro = Contato9Digito.variante(phone_number)
    return nil unless outro

    achados = account.contacts.where(phone_number: outro).limit(2).to_a
    return nil unless achados.size == 1

    Rails.logger.info("[contato_9digito] conta #{account.id}: #{phone_number} -> contato #{achados.first.id} (#{outro})")
    achados.first
  rescue StandardError => e
    Rails.logger.error("[contato_9digito] erro #{e.class}: #{e.message}")
    nil
  end
end

Rails.application.config.to_prepare do
  ContactInboxWithContactBuilder.prepend(Contato9Digito) unless ContactInboxWithContactBuilder < Contato9Digito
  Rails.logger.info("[contato_9digito] ativo (rev1). contas=#{Contato9Digito::CONTAS}")
end
