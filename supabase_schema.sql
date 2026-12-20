-- Tabela principal usada pelo frontend em script.js (db.from('militares'))
CREATE TABLE IF NOT EXISTS public.militares (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nome text NOT NULL,
    rf text,
    patente text NOT NULL,
    status text NOT NULL DEFAULT 'Ativo'
        CHECK (status IN ('Ativo', 'Inativo', 'Expulso', 'Suspenso')),
    categoria text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Caso a tabela já exista sem a coluna rf, adiciona a coluna com segurança
ALTER TABLE public.militares
    ADD COLUMN IF NOT EXISTS rf text;

-- Índice para ajudar na ordenação/busca por patente e nome
CREATE INDEX IF NOT EXISTS idx_militares_patente_nome
    ON public.militares (patente, nome);

-- Habilita Row Level Security (RLS)
ALTER TABLE public.militares ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir leitura e escrita via anon/publishable key do frontend
-- Nota: como a Área Administrativa valida a senha no cliente (script.js),
-- estas políticas liberam SELECT/INSERT/UPDATE/DELETE para a role anon.
DROP POLICY IF EXISTS "Permitir leitura pública de militares" ON public.militares;
CREATE POLICY "Permitir leitura pública de militares"
    ON public.militares
    FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Permitir inserção pública de militares" ON public.militares;
CREATE POLICY "Permitir inserção pública de militares"
    ON public.militares
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir atualização pública de militares" ON public.militares;
CREATE POLICY "Permitir atualização pública de militares"
    ON public.militares
    FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir exclusão pública de militares" ON public.militares;
CREATE POLICY "Permitir exclusão pública de militares"
    ON public.militares
    FOR DELETE
    TO anon, authenticated
    USING (true);
