-- O indice ivfflat tem 10 listas e, por padrao, a busca olha so 1: memorias certas ficavam de fora.
-- Olhar as 10 acha tudo e, no tamanho de uma memoria de projeto, nao fica mais lento.
DO $$
BEGIN
  PERFORM '[1]'::vector;  -- carrega a extensao, para o parametro existir
  ALTER FUNCTION search_memories_by_similarity(vector, int, float, memory_type_enum, text, boolean) SET ivfflat.probes = 10;
END $$;
