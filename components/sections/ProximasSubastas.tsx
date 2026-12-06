import Link from "next/link";
import { ArrowRight, Clock, MapPin, MonitorSmartphone, UserPlus, CalendarClock } from "lucide-react";
import { ENLACES_EXTERNOS } from "@/data/site";
import { proximas } from "@/data/subastas";
import { subastasRepository } from "@/lib/repositories";
import { MESES } from "@/lib/calendario";

/**
 * «Próximas subastas» del inicio.
 *
 * El layout del cliente mostraba aquí lotes concretos con precio y cuenta
 * regresiva. Esos datos viven en la plataforma de subastas, que todavía no
 * expone endpoints públicos (ver docs/BACKEND.md), así que en su lugar se
 * muestran las fechas, y cada una lleva a la plataforma, que es donde se
 * participa.
 */
export async function ProximasSubastas() {
  const subastas = proximas(await subastasRepository.listar());

  return (
    <section className="container-bs py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="titulo-seccion">Próximas subastas</h2>
        <Link
          href="/calendario"
          className="text-bold inline-flex items-center gap-1 text-sm text-darkpurple hover:text-purple"
        >
          Ver calendario completo
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {subastas.map((s) => {
          const [anio, mes, dia] = s.fechaIso.split("-").map(Number);
          const enlace = s.acciones.find((a) => a.externo)?.href ?? ENLACES_EXTERNOS.subastas;

          return (
            <article
              key={s.id}
              className="flex gap-5 rounded-3xl border border-lilac bg-white p-5 shadow-sm"
            >
              <time
                dateTime={s.fechaIso}
                className="bg-grad-marca grid w-24 shrink-0 place-content-center rounded-2xl py-4 text-center text-white"
              >
                <span className="text-title block text-4xl leading-none">{dia}</span>
                <span className="text-bold mt-1 block text-sm uppercase">
                  {MESES[mes - 1].slice(0, 3)}
                </span>
                <span className="block text-xs text-white/75">{anio}</span>
              </time>

              <div className="flex flex-1 flex-col">
                <h3 className="text-title text-xl text-darkpurple">{s.titulo}</h3>
                {s.hora && (
                  <p className="text-bold mt-1 flex items-center gap-1.5 text-sm text-orange">
                    <Clock className="size-4" aria-hidden />
                    {s.hora} h
                  </p>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-sm text-darkpurple/75">
                  {s.sedes.length > 0 ? (
                    <>
                      <MapPin className="size-4" aria-hidden />
                      {s.sedes.join(" y ")}
                    </>
                  ) : (
                    <>
                      <MonitorSmartphone className="size-4" aria-hidden />
                      Participa desde cualquier lugar
                    </>
                  )}
                </p>
                <a
                  href={enlace}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-dark btn-sm mt-auto self-start"
                >
                  Participar
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              </div>
            </article>
          );
        })}

        {/* Sin subastas próximas publicadas (las publica el portal): se dice y se
            ofrece el calendario, en lugar de dejar la fila solo con el registro. */}
        {subastas.length === 0 && (
          <article className="flex gap-5 rounded-3xl border border-lilac bg-white p-5 shadow-sm">
            <span className="bg-grad-marca grid w-24 shrink-0 place-content-center rounded-2xl py-4 text-white">
              <CalendarClock className="size-9" aria-hidden />
            </span>
            <div className="flex flex-1 flex-col">
              <h3 className="text-title text-xl text-darkpurple">Pronto anunciaremos la próxima subasta</h3>
              <p className="mt-1 text-sm text-darkpurple/75">
                Mientras tanto, revisa en el calendario las subastas anteriores.
              </p>
              <Link href="/calendario" className="btn btn-dark btn-sm mt-auto self-start">
                Ver calendario
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </article>
        )}

        {/* Cierra la fila con una invitación a registrarse, que es el paso
            previo para participar en cualquier subasta. */}
        <article className="flex flex-col justify-between gap-4 rounded-3xl bg-peach p-6">
          <div>
            <UserPlus className="size-7 text-orange" aria-hidden />
            <h3 className="text-title mt-3 text-xl text-darkpurple">
              ¿Aún no tienes cuenta?
            </h3>
            <p className="mt-1 text-darkpurple/80">
              Regístrate gratis en minutos y recibe acceso a todas nuestras subastas.
            </p>
          </div>
          <a
            href={ENLACES_EXTERNOS.registro}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm self-start"
          >
            Crear mi cuenta
          </a>
        </article>
      </div>
    </section>
  );
}
