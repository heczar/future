import React, { useState, useEffect } from 'react';
import { Sparkles, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface BibleVerse {
  text: string;
  ref: string;
}

export const RVR1960_VERSES: BibleVerse[] = [
  { text: "Todo lo puedo en Cristo que me fortalece.", ref: "Filipenses 4:13" },
  { text: "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.", ref: "Jeremías 29:11" },
  { text: "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.", ref: "Josué 1:9" },
  { text: "Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas.", ref: "Proverbios 3:5-6" },
  { text: "Jehová es mi pastor; nada me faltará.", ref: "Salmos 23:1" },
  { text: "Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados.", ref: "Romanos 8:28" },
  { text: "Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.", ref: "Isaías 40:31" },
  { text: "Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.", ref: "Salmos 46:1" },
  { text: "Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.", ref: "Mateo 6:33" },
  { text: "El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en quien confiaré.", ref: "Salmos 91:1-2" },
  { text: "Porque no nos ha dado Dios espíritu de cobardía, sino de poder, de amor y de dominio propio.", ref: "2 Timoteo 1:7" },
  { text: "Deléitate asimismo en Jehová, y él te concederá las peticiones de tu corazón. Encomienda a Jehová tu camino, y confía en él; y él hará.", ref: "Salmos 37:4-5" },
  { text: "La paz os dejo, mi paz os doy; yo no os la doy como el mundo la da. No se turbe vuestro corazón, ni tenga miedo.", ref: "Juan 14:27" },
  { text: "Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.", ref: "Proverbios 16:3" },
  { text: "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.", ref: "Isaías 41:10" },
  { text: "Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve.", ref: "Hebreos 11:1" },
  { text: "Alzaré mis ojos a los montes; ¿de dónde vendrá mi auxilio? Mi auxilio viene de Jehová, que hizo los cielos y la tierra.", ref: "Salmos 121:1-2" },
  { text: "Sobre toda cosa guardada, guarda tu corazón; porque de él mana la vida.", ref: "Proverbios 4:23" },
  { text: "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.", ref: "Filipenses 4:6" },
  { text: "Lámpara es a mis pies tu palabra, y lumbrera a mi camino.", ref: "Salmos 119:105" },
  { text: "No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento.", ref: "Romanos 12:2" },
  { text: "Y ahora permanecen la fe, la esperanza y el amor, estos tres; pero el mayor de ellos es el amor.", ref: "1 Corintios 13:13" },
  { text: "Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme?", ref: "Salmos 27:1" },
  { text: "No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos.", ref: "Gálatas 6:9" },
  { text: "Torre fuerte es el nombre de Jehová; a él correrá el justo, y estará levantado.", ref: "Proverbios 18:10" },
  { text: "Y si alguno de vosotros tiene falta de sabiduría, pídala a Dios, el cual da a todos abundantemente y sin reproche, y le será dada.", ref: "Santiago 1:5" },
  { text: "Este es el día que hizo Jehová; nos gozaremos y alegraremos en él.", ref: "Salmos 118:24" },
  { text: "Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres.", ref: "Colosenses 3:23" },
  { text: "Y a Aquel que es poderoso para hacer todas las cosas mucho más abundantemente de lo que pedimos o entendemos...", ref: "Efesios 3:20" },
  { text: "Esforzaos y cobrad ánimo; no temáis, ni tengáis miedo de ellos, porque Jehová tu Dios es el que va contigo; no te dejará, ni te desamparará.", ref: "Deuteronomio 31:6" },
  { text: "Gustad, y ved que es bueno Jehová; dichoso el hombre que confía en él.", ref: "Salmos 34:8" },
  { text: "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.", ref: "Mateo 11:28" },
  { text: "Hierro con hierro se aguza; y así el hombre aguza el rostro de su amigo.", ref: "Proverbios 27:17" },
  { text: "Echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros.", ref: "1 Pedro 5:7" },
  { text: "Bendice, alma mía, a Jehová, y bendiga todo mi ser su santo nombre. Bendice, alma mía, a Jehová, y no olvides ninguno de sus beneficios.", ref: "Salmos 103:1-2" },
  { text: "Por la misericordia de Jehová no hemos sido consumidos, porque nunca decayeron sus misericordias. Nuevas son cada mañana; grande es tu fidelidad.", ref: "Lamentaciones 3:22-23" },
  { text: "Te alabaré; porque formidables, maravillosas son tus obras; estoy maravillado, y mi alma lo sabe muy bien.", ref: "Salmos 139:14" },
  { text: "Si se humillare mi pueblo, sobre el cual mi nombre es invocado, y oraren, y buscaren mi rostro... perdonaré sus pecados, y sanaré su tierra.", ref: "2 Crónicas 7:14" },
  { text: "Me mostrarás la senda de la vida; en tu presencia hay plenitud de gozo; delicias a tu diestra para siempre.", ref: "Salmos 16:11" },
  { text: "Bienaventurado el varón que no anduvo en consejo de malos... Sino que en la ley de Jehová está su delicia.", ref: "Salmos 1:1-2" },
  { text: "Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora.", ref: "Eclesiastés 3:1" },
  { text: "De más estima es el buen nombre que las muchas riquezas, y la buena fama más que la plata y el oro.", ref: "Proverbios 22:1" },
  { text: "En el amor no hay temor, sino que el perfecto amor echa fuera el temor.", ref: "1 Juan 4:18" },
  { text: "En el día que temo, yo en ti confío.", ref: "Salmos 56:3" },
  { text: "No os entristezcáis, porque el gozo de Jehová es vuestra fuerza.", ref: "Nehemías 8:10" },
  { text: "¿Qué, pues, diremos a esto? Si Dios es por nosotros, ¿quién contra nosotros?", ref: "Romanos 8:31" },
  { text: "Jesús le dijo: Si puedes creer, al que cree todo le es posible.", ref: "Marcos 9:23" },
  { text: "Por Jehová son ordenados los pasos del hombre, y él aprueba su camino. Cuando cayere, no quedará postrado, porque Jehová sostiene su mano.", ref: "Salmos 37:23-24" },
  { text: "Estad siempre gozosos. Orad sin cesar. Dad gracias en todo, porque esta es la voluntad de Dios para con vosotros en Cristo Jesús.", ref: "1 Tesalonicenses 5:16-18" },
  { text: "Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas que tú no conoces.", ref: "Jeremías 33:3" },
  { text: "El Señor es mi fuerza y mi cántico, y ha sido mi salvación.", ref: "Éxodo 15:2" },
  { text: "Pedid, y se os dará; buscad, y hallaréis; llamad, y se os abrirá.", ref: "Mateo 7:7" },
  { text: "Los que sembraron con lágrimas, con regocijo segarán.", ref: "Salmos 126:5" },
  { text: "El corazón alegre constituye buen remedio; mas el espíritu triste seca los huesos.", ref: "Proverbios 17:22" },
  { text: "Gracia y paz os sean multiplicadas, en el conocimiento de Dios y de nuestro Señor Jesús.", ref: "2 Pedro 1:2" },
  { text: "Bendito el varón que confía en Jehová, y cuya confianza es Jehová.", ref: "Jeremías 17:7" },
  { text: "El que comenzó en vosotros la buena obra, la perfeccionará hasta el día de Jesucristo.", ref: "Filipenses 1:6" },
  { text: "Jehová cumplirá su propósito en mí; tu misericordia, oh Jehová, es para siempre.", ref: "Salmos 138:8" },
  { text: "La bendición de Jehová es la que enriquece, y no añade tristeza con ella.", ref: "Proverbios 10:22" },
  { text: "He aquí, yo estoy a la puerta y llamo; si alguno oye mi voz y abre la puerta, entraré a él.", ref: "Apocalipsis 3:20" }
];

export default function BibleVerseBubble() {
  return (
    <div 
      className="flex items-center flex-1 w-full min-w-0 mx-2 md:mx-4 relative group"
      title="Versículos Bíblicos (Reina Valera 1960) — Pasa el cursor para pausar la lectura"
    >
      {/* Background ambient glow capsule */}
      <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/30 via-brand-primary/25 to-indigo-600/30 rounded-full blur-md opacity-50 group-hover:opacity-85 transition duration-500 pointer-events-none" />

      <div className="relative w-full flex items-center bg-[#0c0a18]/95 hover:bg-[#110d22] border border-purple-500/30 hover:border-purple-400/60 px-3 md:px-4 py-2 rounded-full shadow-2xl backdrop-blur-xl transition-all overflow-hidden select-none">
        
        {/* Left Fixed Badge */}
        <div className="flex items-center gap-1.5 shrink-0 bg-purple-500/20 border border-purple-500/40 px-2.5 py-1 rounded-full shadow-sm z-20 mr-2">
          <BookOpen className="w-3.5 h-3.5 text-purple-300 animate-pulse shrink-0" />
          <span className="text-[9px] md:text-[10px] font-mono font-black text-purple-200 uppercase tracking-widest whitespace-nowrap">
            RVR 1960
          </span>
        </div>

        {/* Soft edge fade masks */}
        <div className="absolute left-[92px] md:left-[108px] top-0 bottom-0 w-8 bg-gradient-to-r from-[#0c0a18] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0c0a18] to-transparent z-10 pointer-events-none" />

        {/* Continuous Infinite Flowing Marquee Track (Right to Left) */}
        <div className="flex-1 overflow-hidden relative flex items-center h-6 min-w-0">
          <div className="flex whitespace-nowrap animate-bibleMarquee gap-10 md:gap-14 group-hover:[animation-play-state:paused]">
            {/* Primary Track */}
            <div className="flex items-center shrink-0 gap-10 md:gap-14">
              {RVR1960_VERSES.map((v, i) => (
                <div key={`track1-${i}`} className="flex items-center gap-2 md:gap-2.5 shrink-0 text-xs md:text-[13px] text-slate-100">
                  <span className="text-purple-300 font-serif italic text-sm md:text-base leading-none">“</span>
                  <span className="font-normal text-slate-100 tracking-normal leading-none">{v.text}</span>
                  <span className="text-purple-300 font-serif italic text-sm md:text-base leading-none">”</span>
                  <span className="text-[9.5px] md:text-[10.5px] font-bold font-mono text-purple-200 bg-purple-500/25 border border-purple-400/40 px-2.5 py-0.5 rounded-full shrink-0 shadow-sm ml-1">
                    {v.ref}
                  </span>
                  <span className="text-purple-400/50 pl-4 font-mono text-xs">•</span>
                </div>
              ))}
            </div>

            {/* Duplicate Track for Seamless Infinite Looping */}
            <div className="flex items-center shrink-0 gap-10 md:gap-14" aria-hidden="true">
              {RVR1960_VERSES.map((v, i) => (
                <div key={`track2-${i}`} className="flex items-center gap-2 md:gap-2.5 shrink-0 text-xs md:text-[13px] text-slate-100">
                  <span className="text-purple-300 font-serif italic text-sm md:text-base leading-none">“</span>
                  <span className="font-normal text-slate-100 tracking-normal leading-none">{v.text}</span>
                  <span className="text-purple-300 font-serif italic text-sm md:text-base leading-none">”</span>
                  <span className="text-[9.5px] md:text-[10.5px] font-bold font-mono text-purple-200 bg-purple-500/25 border border-purple-400/40 px-2.5 py-0.5 rounded-full shrink-0 shadow-sm ml-1">
                    {v.ref}
                  </span>
                  <span className="text-purple-400/50 pl-4 font-mono text-xs">•</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global inline style for butter-smooth, slow and relaxed infinite marquee */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes bibleMarqueeLoop {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-bibleMarquee {
            display: flex;
            width: max-content;
            animation: bibleMarqueeLoop 950s linear infinite;
          }
          .animate-bibleMarquee:hover {
            animation-play-state: paused;
          }
        `}} />
      </div>
    </div>
  );
}
