import type { Article } from "@/config/library";

/** Orden fijo de países en todos los paneles: de mayor a menor índice de democracia participativa. */
const COUNTRIES = ["Suiza", "Dinamarca", "Noruega", "Finlandia", "Irlanda", "España"] as const;

type Country = (typeof COUNTRIES)[number];

function panel(title: string, max: number, values: Record<Country, [number, string, string?]>) {
  return {
    title,
    max,
    rows: COUNTRIES.map((label) => {
      const [value, display, note] = values[label];
      return { label, value, display, note, highlight: label === "España" };
    }),
  };
}

export const democraciaInfraconstitucional: Article = {
  slug: "la-democracia-infraconstitucional",
  lang: "es",
  line: "democracia",
  title: "La democracia infraconstitucional",
  dek: "La erosión de los derechos constitucionales es la causa principal de la crisis de legitimidad de la democracia.",
  date: "2026-12-08",
  authors: [
    {
      name: "Alejandro Peña",
      role: "Fundador y Director General",
      links: [
        { label: "Substack", href: "https://substack.com/@alejandropenja" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/alejandropenja/" },
        { label: "Bluesky", href: "https://bsky.app/profile/alejandropenja.bsky.social" },
      ],
    },
  ],
  cover: {
    src: "/home/democracia-participativa-v-dem-europa.png",
    width: 2560,
    height: 1440,
    alt: "Gráfico de barras del índice de democracia participativa de V-Dem: Suiza 0,82, Dinamarca 0,71, Noruega 0,70, Finlandia 0,69, Irlanda 0,67 y España 0,62, la última de los seis.",
    caption: "España, a la cola en democracia participativa frente a Suiza, Dinamarca, Noruega, Finlandia e Irlanda. Fuente: V-Dem (2026).",
  },
  tags: ["Legitimidad", "Constitución", "Participación"],
  body: [
    {
      type: "p",
      text: "El Estado democrático de Derecho está pasando por una alarmante crisis de legitimidad. Prueba de ello no es sólo el auge de la extrema derecha en Europa, sino también la desconexión entre muchas de las políticas que propone, y la opinión real de su electorado.",
    },
    {
      type: "p",
      text: "Según un estudio publicado por el Instituto de Investigación Urbana de Barcelona (2026), el 59% de los votantes de la extrema derecha en España respaldan políticas públicas y servicios estatales que sus propios partidos rechazan o proponen recortar. En el caso de la derecha tradicional, este porcentaje sube hasta el 63%. De igual manera, según la revista Public Opinion Quarterly (2026) de la Universidad de Oxford, el 43% de los votantes que se autoidentifican con la derecha apoyan, mayoritariamente, políticas asociadas a la izquierda cuando se les pregunta por ellas sin etiquetas partidistas.",
    },
    {
      type: "stats",
      items: [
        {
          value: "59 %",
          label: "de los votantes de extrema derecha en España respalda políticas y servicios públicos que su propio partido rechaza o quiere recortar.",
          source: "IDRA, 2026",
        },
        {
          value: "63 %",
          label: "de los votantes de la derecha tradicional en España respalda políticas y servicios públicos que su propio partido rechaza o quiere recortar.",
          source: "IDRA, 2026",
        },
        {
          value: "43 %",
          label: "de quienes se identifican con la derecha apoya políticas de izquierda cuando se le pregunta sin etiquetas partidistas.",
          source: "Lachance y Treger, 2026",
        },
      ],
    },

    {
      type: "p",
      text: "Esto no es casualidad. De hecho, existe evidencia de que las probabilidades de decantar el voto hacia la extrema derecha populista aumentan significativamente cuando se combinan dos factores concretos. El primero de ellos es la percepción de inseguridad o amenaza; el segundo, la falta de confianza en la capacidad de las instituciones públicas para resolverla (Bayerlein & Metten, 2023). Una inseguridad que ha conseguido ser canalizada por estos mismos partidos, principalmente, mediante el endurecimiento de las políticas migratorias; punto en el que, generalmente, su electorado sí concuerda.",
    },
    {
      type: "p",
      text: "Una vez más, tampoco es casualidad: la evidencia demuestra que existe una correlación entre la cobertura mediática, la sensación de amenaza asociada a la inmigración y el aumento del voto a la extrema derecha. Incrementar la visibilidad de noticias sobre inmigración eleva la percepción subjetiva de inseguridad y el apoyo electoral a partidos de extrema derecha (Boomgaarden & Vliegenthart, 2007), incluso en territorios donde los índices de delincuencia no han subido, como es el caso de España (Ministerio del Interior, 2026; Instituto Nacional de Estadística, 2026). De igual manera, cuando los medios vinculan la inmigración con el conflicto, son estas mismas formaciones políticas las que se ven beneficiadas (Couttenier et al., 2024; Hestermann, 2025). En la red social X, sin ir más lejos, encontramos un caso de amplificación de este fenómeno, donde estudios recientes han detectado que casi la mitad de las menciones sobre inmigración contienen algún tipo de desinformación, bulo o dato descontextualizado (Fad Juventud, 2026). Los estudios coinciden en que la sensación de inseguridad asociada a la inmigración responde mucho más a la exposición mediática que a la experiencia directa o a las estadísticas oficiales de criminalidad (Couttenier et al., 2024).",
    },
    {
      type: "flow",
      steps: [
        {
          title: "Exposición mediática",
          body: "Más noticias sobre inmigración, a menudo vinculadas al conflicto. En X, casi la mitad de las menciones contiene desinformación.",
        },
        {
          title: "Percepción de amenaza",
          body: "Crece la inseguridad subjetiva, aunque los índices de delincuencia no suban.",
        },
        {
          title: "Desconfianza institucional",
          body: "Las instituciones no parecen capaces de resolver esa inseguridad.",
        },
        {
          title: "Voto a la extrema derecha",
          body: "La combinación de amenaza y desconfianza dispara la probabilidad de voto populista.",
        },
      ],
      caption:
        "Figura 1. Cómo la cobertura mediática se convierte en voto. Fuentes: Boomgaarden y Vliegenthart (2007); Bayerlein y Metten (2023); Couttenier et al. (2024); Fad Juventud (2026).",
    },
    {
      type: "p",
      text: "La opinión pública, en definitiva, termina siendo formada a través de la crispación, la ansiedad y la desconfianza generadas por una agenda ideológica sin fundamento científico, en lugar de por la racionalidad o las necesidades reales de la ciudadanía.",
    },

    {
      type: "p",
      text: "Sin embargo, aunque son los partidos políticos de extrema derecha quienes están logrando capitalizar el descontento, la crisis de legitimidad de las democracias europeas no tiene origen en su auge, sino que este es, más bien, una consecuencia de la erosión sostenida de la confianza hacia los actores e instituciones de intermediación política.",
    },
    {
      type: "p",
      text: "En mi opinión, es la palabra 'erosión' la que mejor representa las grietas del Estado democrático de Derecho. Cuando se erosionan, por ejemplo, los principios de la Constitución, no se puede hablar de un acto anticonstitucional, pero sí de un incumplimiento parcial o de la consolidación de un Estado 'infraconstitucional'; es decir, de aquel Estado que posee una Constitución cuyas instituciones son incapaces de garantizar, pero cuyas omisiones son lo suficientemente laxas o ambiguas como para no considerarse vulneraciones de derechos.",
    },
    {
      type: "p",
      text: "Pienso, por ejemplo, en el recientemente reivindicado Artículo 47 de la Constitución Española, que obliga a los poderes públicos a establecer las normas pertinentes para garantizar al derecho a la vivienda e impedir la especulación. Pienso en el Artículo 20, que protege el derecho a comunicar o recibir libremente información veraz por parte de cualquier medio de difusión. Y pienso, sobre todo, en el Artículo 9.2, según el cual corresponde a los poderes públicos promover las condiciones para facilitar la participación de todos los ciudadanos en la vida política; o en el 23.1, que establece el derecho de los ciudadanos a participar en los asuntos públicos, matiza, directamente o por medio de representantes.",
    },
    {
      type: "cards",
      items: [
        { kicker: "Art. 47", title: "Vivienda", body: "Los poderes públicos deben establecer las normas para hacer efectivo el derecho a la vivienda e impedir la especulación." },
        { kicker: "Art. 20", title: "Información veraz", body: "Derecho a comunicar o recibir libremente información veraz por cualquier medio de difusión." },
        { kicker: "Art. 9.2", title: "Condiciones para participar", body: "Corresponde a los poderes públicos facilitar la participación de toda la ciudadanía en la vida política." },
        { kicker: "Art. 23.1", title: "Asuntos públicos", body: "Derecho a participar en los asuntos públicos, directamente o por medio de representantes." },
      ],
      caption: "Fuente: Constitución Española (1978).",
    },

    {
      type: "p",
      text: "Según la encuesta sobre calidad democrática del Centro de Investigaciones Sociológicas (2026a), más del 80% de los españoles prefiere la democracia frente a cualquier otra forma de gobierno, pero sólo alrededor del 20% se declara 'muy o bastante' satisfecho con su funcionamiento. La ciudadanía le otorga suspensos sistemáticos a los órganos legislativos y gubernamentales, concretamente con una nota de 4,34/10 en su confianza sobre el Parlamento español, y un 4,14/10 en su confianza sobre el Gobierno de España (CIS, 2026b). En la misma línea, la Organización para la Cooperación y el Desarrollo Económico (2024) sitúa el nivel de confianza alto y moderado en los partidos políticos españoles en apenas un 18%, siendo la institución peor valorada del país.",
    },
    {
      type: "bars",
      panels: [
        {
          title: "Población española, en %",
          max: 100,
          rows: [
            { label: "Prefiere la democracia", value: 80, display: "> 80 %" },
            { label: "Está satisfecha con su funcionamiento", value: 20, display: "≈ 20 %", highlight: true },
          ],
        },
      ],
      caption: "Figura 2. Apoyo a la democracia frente a satisfacción con su funcionamiento en España. Fuente: CIS (2026a), Encuesta sobre calidad democrática.",
    },
    {
      type: "stats",
      items: [
        { value: "4,34", label: "sobre 10: confianza en el Parlamento español.", source: "CIS, 2026b" },
        { value: "4,14", label: "sobre 10: confianza en el Gobierno de España.", source: "CIS, 2026b" },
        { value: "18 %", label: "confía en los partidos políticos, la institución peor valorada del país.", source: "OCDE, 2024" },
      ],
    },
    {
      type: "p",
      text: "Esa erosión infraconstitucional en los mecanismos de participación democrática, junto con la prevalencia de la representatividad sobre la iniciativa política directa, son dos de los factores que indudablemente motivan la desconfianza en las instituciones, y que promueven las condiciones necesarias para que el discurso de la extrema derecha cale en la opinión pública.",
    },

    {
      type: "p",
      text: "De nuevo, los estudios muestran evidencias de que los países con mecanismos institucionalizados de participación democrática presentan mayores niveles de confianza política y calidad de vida (Altman, 2019; Frey & Stutzer, 2002). Si se comparan el Índice de Democracia Participativa del Instituto V-Dem (Good et al., 2026) con los datos de confianza y eficacia política de la OCDE (2024) y el World Happiness Report 2026 elaborado por el Wellbeing Research Centre de la Universidad de Oxford, Gallup y la ONU (Helliwell et al., 2026), los Estados europeos con mayor tradición participativa encabezan todas las clasificaciones:",
    },
    {
      type: "list",
      items: [
        "Suiza es uno de los máximos exponentes mundiales en democracia directa mediante referéndums vinculantes e iniciativas populares federales y cantonales. Con un 0,82/1 en el índice V-Dem, registra un 62 % de confianza en su Gobierno, un 58 % de ciudadanos que sienten tener voz en el sistema y una puntuación de calidad de vida de 7,018, que la coloca en 10.º puesto mundial.",
        "Finlandia, con iniciativas ciudadanas vinculantes al Parlamento como _Kansalaisaloite_ y un índice V-Dem de 0,69/1, alcanza en torno al 52 % de confianza gubernamental, un 46 % de eficacia política interna y lidera el bienestar mundial con 7,764 puntos, el 1.º puesto.",
        "Dinamarca, con 0,71/1 en V-Dem; 44 % de confianza y 44 % de percepción de voz según la OCDE; y Noruega, con 0,70/1 en V-Dem; 48 % de confianza y 35 % de voz, ocupan respectivamente el 3.º (7,539) y el 6.º puesto (7,242) en el World Happiness Report 2026.",
        "Irlanda, que ha institucionalizado las Asambleas Ciudadanas deliberativas vinculadas a referéndums constitucionales, con un 0,67/1 en V-Dem, registra un 47 % de confianza en su Gobierno, un 36 % de eficacia política interna (seis puntos por encima de la media OCDE) y 6,928 puntos de bienestar, situándola en el 13.º puesto.",
      ],
    },
    {
      type: "p",
      text: "En contraste, España registra un 0,62/1 en V-Dem, contando únicamente con mecanismos como las Iniciativas Legislativas Populares, que exigen 500.000 firmas sin debate parlamentario vinculante, y cuyos referéndums tienen carácter meramente consultivo, presenta un 37 % de confianza gubernamental, un 24 % de percepción de tener voz política y 6,540 puntos en el World Happiness Report 2026, cayendo hasta el puesto 41.º.",
    },
    {
      type: "bars",
      legend: { base: "Países con mayor tradición participativa", highlight: "España" },
      panels: [
        panel("Democracia participativa (V-Dem, 0–1)", 1, {
          Suiza: [0.82, "0,82"],
          Dinamarca: [0.71, "0,71"],
          Noruega: [0.7, "0,70"],
          Finlandia: [0.69, "0,69"],
          Irlanda: [0.67, "0,67"],
          España: [0.62, "0,62"],
        }),
        panel("Confianza en el Gobierno (%)", 100, {
          Suiza: [62, "62 %"],
          Dinamarca: [44, "44 %"],
          Noruega: [48, "48 %"],
          Finlandia: [52, "52 %"],
          Irlanda: [47, "47 %"],
          España: [37, "37 %"],
        }),
        panel("Sienten que tienen voz (%)", 100, {
          Suiza: [58, "58 %"],
          Dinamarca: [44, "44 %"],
          Noruega: [35, "35 %"],
          Finlandia: [46, "46 %"],
          Irlanda: [36, "36 %"],
          España: [24, "24 %"],
        }),
        panel("Bienestar (World Happiness Report, 0–10)", 10, {
          Suiza: [7.018, "7,018"],
          Dinamarca: [7.539, "7,539"],
          Noruega: [7.242, "7,242"],
          Finlandia: [7.764, "7,764"],
          Irlanda: [6.928, "6,928"],
          España: [6.54, "6,540"],
        }),
      ],
      caption:
        "Figura 3. Participación, confianza y bienestar en seis países europeos, ordenados por su índice de democracia participativa. El puesto mundial de cada país en bienestar figura en la tabla 1. Fuentes: V-Dem (Good God et al., 2026); OCDE (2024); World Happiness Report 2026 (Helliwell et al., 2026).",
    },
    {
      type: "table",
      caption: "Tabla 1. Democracia participativa (V-Dem, 0–1), confianza en el Gobierno y percepción de voz (OCDE, %) y bienestar (World Happiness Report 2026, puntuación y puesto mundial).",
      head: ["País", "V-Dem", "Confianza", "Voz", "Bienestar", "Puesto"],
      rows: [
        ["Suiza", "0,82", "62 %", "58 %", "7,018", "10.º"],
        ["Dinamarca", "0,71", "44 %", "44 %", "7,539", "3.º"],
        ["Noruega", "0,70", "48 %", "35 %", "7,242", "6.º"],
        ["Finlandia", "0,69", "52 %", "46 %", "7,764", "1.º"],
        ["Irlanda", "0,67", "47 %", "36 %", "6,928", "13.º"],
        ["España", "0,62", "37 %", "24 %", "6,540", "41.º"],
      ],
    },

    {
      type: "p",
      text: "Por lo general, parece obvio que recuperar la legitimidad mediante la implementación de mecanismos de participación democrática es una medida urgente que España debe implementar cuanto antes, pero para que resulte efectiva deben cumplirse ciertas garantías institucionales. Los datos europeos muestran que la participación democrática sólo es capaz de fortalecer la legitimidad cuando va acompañada de un índice de corrupción reducido, un sistema de deliberación sólido y un compromiso vinculante que garantice la capacidad real de decisión de la ciudadanía (Dryzek et al., 2019; OCDE, 2024). De lo contrario, es más que probable que las iniciativas de participación sean diseñadas de forma plebiscitaria y polarizante, como ocurrió, por ejemplo, con el referéndum del Brexit de Reino Unido (Norris & Inglehart, 2019), llegando incluso a profundizar en la desafección de la ciudadanía por las instituciones democráticas y a agravar todavía más el descontento (Altman, 2019).",
    },
    {
      type: "cards",
      items: [
        { kicker: "01", title: "Corrupción reducida", body: "Sin integridad institucional, abrir la participación no devuelve la confianza perdida." },
        { kicker: "02", title: "Deliberación sólida", body: "Información contrastada y tiempo para debatir: lo contrario de un plebiscito polarizante." },
        { kicker: "03", title: "Compromiso vinculante", body: "La decisión ciudadana tiene efectos reales; si no, la participación agrava la desafección." },
      ],
      caption: "Fuentes: Dryzek et al. (2019); OCDE (2024); Altman (2019).",
    },
    {
      type: "p",
      text: "Además, según muestran los datos, los países con mayores niveles de participación democrática, confianza institucional y calidad de vida, tampoco son inmunes al avance electoral de la extrema derecha. De hecho, en varios de ellos estas formaciones alcanzan porcentajes de voto iguales o superiores a la media europea (Mudde, 2019; Rooduijn et al., 2024). Al igual que en España, la causa parece residir en el miedo a la inmigración (Norris & Inglehart, 2019), amplificado por los medios de comunicación y las redes sociales, pero ni mucho menos amparado por los datos reales: las proyecciones demográficas muestran que las personas migrantes compensan el envejecimiento vegetativo y sostienen la población activa (CES, 2025; Eurostat, 2026), que aportan más en impuestos y cotizaciones de lo que reciben en prestaciones sociales, sanidad y educación (OCDE, 2021), y que la variable principal que explica los índices de criminalidad no es el origen cultural, sino la edad, la concentración urbana en barrios segregados y el nivel socioeconómico (Sánchez Barricarte, 2026).",
    },
    {
      type: "cards",
      items: [
        { kicker: "Demografía", title: "Sostienen la población activa", body: "Las personas migrantes compensan el envejecimiento vegetativo de la población (CES, 2025; Eurostat, 2026)." },
        { kicker: "Fiscalidad", title: "Aportan más de lo que reciben", body: "Contribuyen más en impuestos y cotizaciones que lo que reciben en prestaciones, sanidad y educación (OCDE, 2021)." },
        {
          kicker: "Criminalidad",
          title: "No explica el origen",
          body: "La delincuencia la explican la edad, la concentración en barrios segregados y el nivel socioeconómico (Sánchez Barricarte, 2026).",
        },
      ],
    },

    {
      type: "p",
      text: "Aunque la democracia deliberativa no sea capaz, o al menos no en solitario, de frenar el avance electoral de la extrema derecha, sí que demuestra ser capaz de moderar el discurso, de frenar las tendencias políticas autoritarias, y de evitar el recorte en materia de libertades y derechos civiles (Dryzek et al. 2019; Farrell & Suiter, 2019). Los mecanismos de participación democrática, como la institucionalización de asambleas ciudadanas y la naturaleza vinculante de las decisiones colectivas, resultan hoy más necesarias que nunca para recuperar la legitimidad de las instituciones públicas y luchar contra el auge del discurso de la extrema derecha, que recientemente ha derivado en un autoritarismo perjudicial a escala global en países como Estados Unidos o Argentina. Por supuesto, estos avances en materia de derechos democráticos deben ir acompañados de una iniciativa estricta de regulación en todos los ámbitos que influyen en el correcto desarrollo de la democracia, como son el derecho a la información veraz en medios de comunicación y redes sociales, o la defensa de los derechos humanos, la igualdad y el pluralismo político.",
    },
    {
      type: "p",
      text: "No sólo las instituciones públicas, sino también la ciudadanía, debemos velar por la lucha contra la degradación infraconstitucional del Estado social y democrático de Derecho. Puede que la Constitución, tal y como se le ha criticado en muchas ocasiones, tienda excesivamente al estancamiento en una sociedad que exige atender a un proceso constante de modernización, o que en ocasiones haya sido instrumentalizada por ciertos grupos políticos en según que situaciones de conveniencia. Pero precisamente por eso es necesario que hagamos valer su capacidad de proteger los derechos fundamentales más allá de la erosión provocada por los intereses partidistas y las dinámicas del mercado. La única respuesta ante el odio y la desinformación, es la democracia.",
    },

    { type: "h2", id: "bibliografia", text: "Bibliografía" },
    {
      type: "references",
      items: [
        { text: "Altman, D. (2019). _Citizenship and contemporary direct democracy_. Cambridge University Press.", href: "https://doi.org/10.1017/9781108634397" },
        {
          text: "Bayerlein, M., & Metten, A. (2023, 19 de diciembre). _The anxious voter: Linking fears to right-wing populist voting_. The Loop – ECPR's Political Science Blog.",
          href: "https://theloop.ecpr.eu/the-anxious-voter-linking-fears-to-right-wing-populist-voting/",
        },
        {
          text: "Boomgaarden, H. G., & Vliegenthart, R. (2007). Explaining the rise of anti-immigrant parties: The role of news media content. _Electoral Studies_, _26_(2), 404–417.",
          href: "https://doi.org/10.1016/j.electstud.2006.10.018",
        },
        {
          text: "Consejo Económico y Social de España [CES]. (2025). _La realidad migratoria en España: prioridades para las políticas públicas_ (Informe 02/2025).",
          href: "https://www.ces.es/",
        },
        { text: "Centro de Investigaciones Sociológicas [CIS]. (2026a, julio). _Encuesta sobre calidad democrática_.", href: "https://www.cis.es/" },
        { text: "Centro de Investigaciones Sociológicas [CIS]. (2026b, diciembre). _Encuesta sobre tendencias sociales (VI)_ (Estudio n.º 3586).", href: "https://www.cis.es/" },
        {
          text: "Couttenier, M., Hatte, S., Thoenig, M., & Vlachos, S. (2024). Anti-Muslim voting and media coverage of immigrant crimes. _The Review of Economics and Statistics_, _106_(2), 576–592.",
        },
        {
          text: "Dryzek, J. S., Bächtiger, A., Chambers, S., Cohen, J., Druckman, J. N., Felicetti, A., Fishkin, J. S., Farrell, D. M., Fung, A., Gutmann, A., Landemore, H., Mansbridge, J., Marien, S., Neblo, M. A., Niemeyer, S., Setälä, M., Slothuus, R., Suiter, J., Thompson, D., & Warren, M. E. (2019). The crisis of democracy and the science of deliberation. _Science_, _363_(6432), 1144–1146.",
          href: "https://doi.org/10.1126/science.aaw2694",
        },
        { text: "Eurostat. (2026). _Migration and migrant population statistics_. Comisión Europea.", href: "https://ec.europa.eu/eurostat/" },
        { text: "Fad Juventud. (2026). _Entre el ruido y los datos: Una mirada a las temáticas donde se concentra la desinformación que afecta a la juventud_.", href: "https://www.fad.es/" },
        { text: "Farrell, D. M., & Suiter, J. (2019). _Reimagining democracy: Lessons in deliberative democracy from the Irish front line_. Cornell University Press." },
        { text: "Frey, B. S., & Stutzer, A. (2002). _Happiness and Economics: How the Economy and Institutions Affect Human Well-Being_. Princeton University Press." },
        { text: "Fundación de Estudios de Economía Aplicada [Fedea]. (2025). _Inmigración, mercado de trabajo y sostenibilidad fiscal en España_.", href: "https://fedea.net/" },
        {
          text: "Good God, A., Nord, M., & Lindberg, S. I. (2026). _Democracy report 2026: Unraveling the democratic era?_ V-Dem Institute, University of Gothenburg.",
          href: "https://www.v-dem.net/publications/democracy-reports/",
        },
        { text: "Hestermann, T. (2025). _Herkunft von Tatverdächtigen in deutschen Medien_ [Informe sobre cobertura mediática y delincuencia]. Hochschule Macromedia." },
        { text: "Instituto Nacional de Estadística. (2026). _Estadística de Condenados: Adultos / Menores_.", href: "https://www.ine.es/" },
        {
          text: "Lachance, S., & Treger, C. (2026). Thinking ideologically: The limited role of left and right labels as policy shortcuts. _Public Opinion Quarterly_, _90_(3), 730–757.",
          href: "https://doi.org/10.1093/poq/nfag015",
        },
        {
          text: "Martínez, R., Gummà, E., & Rodríguez, A. (2026, octubre). _Un modelo económico que no llega a fin de mes: Percepciones ciudadanas sobre el coste de la vida y alternativas de política económica_. Instituto de Investigación Urbana de Barcelona (IDRA).",
          href: "https://idrabcn.com/",
        },
        {
          text: "Ministerio del Interior. (2026). _Balance de criminalidad. Cuarto trimestre 2025_. Secretaría de Estado de Seguridad.",
          href: "https://www.interior.gob.es/opencms/export/sites/default/.galleries/galeria-de-prensa/documentos-y-multimedia/balances-e-informes/2025/Balance-de-Criminalidad_Cuarto_Trimestre_2025.pdf",
        },
        { text: "Mudde, C. (2019). _The Far Right Today_. Polity Press." },
        { text: "Norris, P., & Inglehart, R. (2019). _Cultural Backlash: Trump, Brexit, and Authoritarian Populism_. Cambridge University Press.", href: "https://doi.org/10.1017/9781108595841" },
        {
          text: "Organización para la Cooperación y el Desarrollo Económicos [OCDE]. (2024). _OECD Survey on Drivers of Trust in Public Institutions – 2024 Results: Building Trust in a Complex Policy Environment_. OECD Publishing.",
          href: "https://doi.org/10.1787/9a20554b-en",
        },
        { text: "Organización para la Cooperación y el Desarrollo Económicos [OCDE]. (2021). _International Migration Outlook 2021_. OECD Publishing." },
        {
          text: "Rooduijn, M., Pirro, A. L. P., Halikiopoulou, D., Froio, C., Van Kessel, S., De Lange, S. L., Mudde, C., & Taggart, P. (2024). The PopuList: A database of populist, far-left, and far-right parties in Europe (Version 3.0). _European Journal of Political Research_, _63_(3), 969–981.",
          href: "https://doi.org/10.1111/1475-6765.12614",
        },
        {
          text: "Sánchez Barricarte, J. J. (2026). Análisis de los niveles de delincuencia de la población adulta en España según nacionalidad (2007-2023). _Revista Española de Investigaciones Sociológicas_, (195), 103–124.",
          href: "https://doi.org/10.5477/cis/reis.195.103-124",
        },
      ],
    },
  ],
};
