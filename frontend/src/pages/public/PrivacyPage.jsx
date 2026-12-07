import { usePageMeta } from "../../hooks/usePageMeta";
import { site } from "../../config/site";

// MODELO GENÉRICO — revisar com o responsável legal antes da publicação.
export default function PrivacyPage() {
  usePageMeta({ title: "Política de privacidade" });
  return (
    <section className="section">
      <div className="container max-w-3xl">
        <p className="eyebrow">Transparência</p>
        <h1 className="mt-3 text-4xl">Política de privacidade</h1>
        <div className="mt-8 space-y-6 leading-relaxed text-ink-soft [&_h2]:mb-2 [&_h2]:text-xl">
          <section>
            <h2>Quais dados coletamos</h2>
            <p>
              Ao enviar um formulário de contato ou de interesse, coletamos nome, e-mail, telefone e a mensagem informada, além do
              imóvel de interesse, quando houver.
            </p>
          </section>
          <section>
            <h2>Para que usamos</h2>
            <p>
              Os dados são usados exclusivamente para responder ao seu contato e dar continuidade ao atendimento imobiliário
              solicitado. Não vendemos nem compartilhamos seus dados com terceiros para fins de marketing.
            </p>
          </section>
          <section>
            <h2>Armazenamento e segurança</h2>
            <p>As informações ficam armazenadas em sistema com acesso restrito ao corretor responsável.</p>
          </section>
          <section>
            <h2>Seus direitos</h2>
            <p>
              Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar acesso, correção ou exclusão
              dos seus dados a qualquer momento
              {site.email ? (
                <>
                  {" "}pelo e-mail <a href={`mailto:${site.email}`} className="font-medium text-brand hover:underline">{site.email}</a>
                </>
              ) : null}
              .
            </p>
          </section>
          <section>
            <h2>Cookies</h2>
            <p>Este site não utiliza cookies de rastreamento ou publicidade.</p>
          </section>
        </div>
      </div>
    </section>
  );
}
