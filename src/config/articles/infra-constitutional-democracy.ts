import type { Article } from "@/config/library";

/** English version of «La democracia infraconstitucional». Same order of countries in every panel. */
const COUNTRIES = ["Switzerland", "Denmark", "Norway", "Finland", "Ireland", "Spain"] as const;

type Country = (typeof COUNTRIES)[number];

function panel(title: string, max: number, values: Record<Country, [number, string, string?]>) {
  return {
    title,
    max,
    rows: COUNTRIES.map((label) => {
      const [value, display, note] = values[label];
      return { label, value, display, note, highlight: label === "Spain" };
    }),
  };
}

export const infraConstitutionalDemocracy: Article = {
  slug: "infra-constitutional-democracy",
  lang: "en",
  line: "democracia",
  title: "Infra-constitutional democracy",
  dek: "The erosion of constitutional rights is the main cause of democracy's crisis of legitimacy.",
  date: "2026-12-08",
  authors: [
    {
      name: "Alejandro Peña",
      role: "Founder and Executive Director",
      links: [
        { label: "Substack", href: "https://substack.com/@alejandropenja" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/alejandropenja/" },
        { label: "Bluesky", href: "https://bsky.app/profile/alejandropenja.bsky.social" },
      ],
    },
  ],
  cover: {
    src: "/home/participatory-democracy-v-dem-europe.png",
    width: 2560,
    height: 1440,
    alt: "Bar chart of the V-Dem participatory democracy index: Switzerland 0.82, Denmark 0.71, Norway 0.70, Finland 0.69, Ireland 0.67 and Spain 0.62, the lowest of the six.",
    caption: "Spain trails Switzerland, Denmark, Norway, Finland and Ireland in participatory democracy. Source: V-Dem (2026).",
  },
  tags: ["Legitimacy", "Constitution", "Participation"],
  body: [
    {
      type: "p",
      text: "The democratic rule of law is going through an alarming crisis of legitimacy. The proof is not only the rise of the far right in Europe, but also the disconnect between many of the policies it proposes and what its voters actually think.",
    },
    {
      type: "p",
      text: "According to a study published by the Barcelona Urban Research Institute (2026), 59% of far-right voters in Spain support public policies and state services that their own parties reject or want to cut. Among voters of the traditional right, the figure rises to 63%. Likewise, according to Public Opinion Quarterly (2026), published by Oxford University, 43% of voters who identify with the right mostly support policies associated with the left when asked about them without party labels.",
    },
    {
      type: "stats",
      items: [
        {
          value: "59%",
          label: "of far-right voters in Spain support public policies and services that their own party rejects or wants to cut.",
          source: "IDRA, 2026",
        },
        {
          value: "63%",
          label: "of traditional right-wing voters in Spain support public policies and services that their own party rejects or wants to cut.",
          source: "IDRA, 2026",
        },
        {
          value: "43%",
          label: "of those who identify with the right support left-wing policies when asked without party labels.",
          source: "Lachance and Treger, 2026",
        },
      ],
    },

    {
      type: "p",
      text: "This is no coincidence. In fact, there is evidence that the likelihood of voting for the populist far right rises significantly when two specific factors combine. The first is a perception of insecurity or threat; the second, a lack of trust in the ability of public institutions to deal with it (Bayerlein & Metten, 2023). This insecurity has been channelled by those same parties mainly through tougher migration policies, which is generally the point on which their voters do agree with them.",
    },
    {
      type: "p",
      text: "Once again, this is no coincidence either: the evidence shows a correlation between media coverage, the sense of threat associated with immigration and a rise in the far-right vote. Increasing the visibility of news about immigration raises the subjective perception of insecurity and electoral support for far-right parties (Boomgaarden & Vliegenthart, 2007), even in places where crime rates have not risen, as is the case in Spain (Ministry of the Interior, 2026; National Statistics Institute, 2026). Similarly, when the media link immigration with conflict, it is these same political parties that benefit (Couttenier et al., 2024; Hestermann, 2025). On the social network X, to take one example, this phenomenon is amplified: recent studies have found that almost half of all mentions of immigration contain some form of disinformation, hoax or decontextualised data (Fad Juventud, 2026). Studies agree that the sense of insecurity associated with immigration responds far more to media exposure than to direct experience or official crime statistics (Couttenier et al., 2024).",
    },
    {
      type: "flow",
      steps: [
        {
          title: "Media exposure",
          body: "More news about immigration, often linked to conflict. On X, almost half of all mentions contain disinformation.",
        },
        {
          title: "Perceived threat",
          body: "Subjective insecurity grows, even though crime rates do not rise.",
        },
        {
          title: "Institutional distrust",
          body: "Institutions do not seem able to deal with that insecurity.",
        },
        {
          title: "Far-right vote",
          body: "The combination of threat and distrust sharply raises the likelihood of a populist vote.",
        },
      ],
      caption:
        "Figure 1. How media coverage turns into votes. Sources: Boomgaarden and Vliegenthart (2007); Bayerlein and Metten (2023); Couttenier et al. (2024); Fad Juventud (2026).",
    },
    {
      type: "p",
      text: "Public opinion, in short, ends up being shaped by the tension, anxiety and distrust generated by an ideological agenda with no scientific basis, rather than by reason or by the real needs of citizens.",
    },

    {
      type: "p",
      text: "However, although it is far-right parties that are managing to capitalise on discontent, the crisis of legitimacy of European democracies does not originate in their rise. Their rise is, rather, a consequence of the sustained erosion of trust in the actors and institutions of political intermediation.",
    },
    {
      type: "p",
      text: "In my view, the word 'erosion' best describes the cracks in the democratic rule of law. When the principles of the Constitution are eroded, for example, one cannot speak of an unconstitutional act, but one can speak of partial non-compliance, or of the consolidation of an 'infra-constitutional' state: a state that has a Constitution its institutions are unable to guarantee, but whose omissions are lax or ambiguous enough not to count as violations of rights.",
    },
    {
      type: "p",
      text: "I am thinking, for example, of the recently invoked Article 47 of the Spanish Constitution, which requires public authorities to lay down the rules needed to guarantee the right to housing and prevent speculation. I am thinking of Article 20, which protects the right to freely communicate or receive truthful information through any means of dissemination. And I am thinking, above all, of Article 9.2, under which public authorities must promote the conditions that make it easier for all citizens to take part in political life; or of Article 23.1, which establishes the right of citizens to take part in public affairs, directly or, it specifies, through representatives.",
    },
    {
      type: "cards",
      items: [
        { kicker: "Art. 47", title: "Housing", body: "Public authorities must lay down the rules to make the right to housing effective and prevent speculation." },
        { kicker: "Art. 20", title: "Truthful information", body: "The right to freely communicate or receive truthful information through any means of dissemination." },
        { kicker: "Art. 9.2", title: "Conditions for participation", body: "Public authorities must make it easier for all citizens to take part in political life." },
        { kicker: "Art. 23.1", title: "Public affairs", body: "The right to take part in public affairs, directly or through representatives." },
      ],
      caption: "Source: Spanish Constitution (1978).",
    },

    {
      type: "p",
      text: "According to the Sociological Research Centre's survey on the quality of democracy (2026a), more than 80% of Spaniards prefer democracy to any other form of government, but only around 20% say they are 'very or fairly' satisfied with how it works. Citizens consistently give legislative and governmental bodies a failing grade: 4.34/10 for their trust in the Spanish Parliament, and 4.14/10 for their trust in the Government of Spain (CIS, 2026b). Along the same lines, the Organisation for Economic Co-operation and Development (2024) puts high or moderate trust in Spanish political parties at just 18%, making them the country's worst-rated institution.",
    },
    {
      type: "bars",
      panels: [
        {
          title: "Spanish population, %",
          max: 100,
          rows: [
            { label: "Prefer democracy", value: 80, display: "> 80%" },
            { label: "Are satisfied with how it works", value: 20, display: "≈ 20%", highlight: true },
          ],
        },
      ],
      caption: "Figure 2. Support for democracy versus satisfaction with how it works in Spain. Source: CIS (2026a), Survey on the quality of democracy.",
    },
    {
      type: "stats",
      items: [
        { value: "4.34", label: "out of 10: trust in the Spanish Parliament.", source: "CIS, 2026b" },
        { value: "4.14", label: "out of 10: trust in the Government of Spain.", source: "CIS, 2026b" },
        { value: "18%", label: "trust political parties, the country's worst-rated institution.", source: "OECD, 2024" },
      ],
    },
    {
      type: "p",
      text: "This infra-constitutional erosion of the mechanisms of democratic participation, together with the prevalence of representation over direct political initiative, are two of the factors that undoubtedly fuel distrust in institutions, and that create the conditions for far-right discourse to take hold in public opinion.",
    },

    {
      type: "p",
      text: "Again, studies show evidence that countries with institutionalised mechanisms of democratic participation have higher levels of political trust and quality of life (Altman, 2019; Frey & Stutzer, 2002). If we compare the V-Dem Institute's Participatory Democracy Index (Good et al., 2026) with the OECD's data on trust and political efficacy (2024) and the World Happiness Report 2026, produced by Oxford University's Wellbeing Research Centre, Gallup and the UN (Helliwell et al., 2026), the European states with the strongest participatory tradition top every ranking:",
    },
    {
      type: "list",
      items: [
        "Switzerland is one of the world's leading examples of direct democracy, through binding referendums and federal and cantonal popular initiatives. With 0.82/1 on the V-Dem index, it records 62% trust in its Government, 58% of citizens who feel they have a say in the system, and a quality-of-life score of 7.018, which ranks it 10th in the world.",
        "Finland, with citizens' initiatives that bind Parliament, such as _Kansalaisaloite_, and a V-Dem index of 0.69/1, reaches around 52% trust in government and 46% internal political efficacy, and leads global wellbeing with 7.764 points, in 1st place.",
        "Denmark, with 0.71/1 on V-Dem, 44% trust and 44% who feel they have a say according to the OECD, and Norway, with 0.70/1 on V-Dem, 48% trust and 35% voice, rank 3rd (7.539) and 6th (7.242) respectively in the World Happiness Report 2026.",
        "Ireland, which has institutionalised deliberative Citizens' Assemblies linked to constitutional referendums, scores 0.67/1 on V-Dem, records 47% trust in its Government and 36% internal political efficacy (six points above the OECD average), and scores 6.928 points for wellbeing, placing it 13th.",
      ],
    },
    {
      type: "p",
      text: "By contrast, Spain scores 0.62/1 on V-Dem. It has only mechanisms such as Popular Legislative Initiatives, which require 500,000 signatures without any binding parliamentary debate, and its referendums are merely consultative. It records 37% trust in government, 24% who feel they have a political voice, and 6.540 points in the World Happiness Report 2026, falling to 41st place.",
    },
    {
      type: "bars",
      legend: { base: "Countries with the strongest participatory tradition", highlight: "Spain" },
      panels: [
        panel("Participatory democracy (V-Dem, 0–1)", 1, {
          Switzerland: [0.82, "0.82"],
          Denmark: [0.71, "0.71"],
          Norway: [0.7, "0.70"],
          Finland: [0.69, "0.69"],
          Ireland: [0.67, "0.67"],
          Spain: [0.62, "0.62"],
        }),
        panel("Trust in government (%)", 100, {
          Switzerland: [62, "62%"],
          Denmark: [44, "44%"],
          Norway: [48, "48%"],
          Finland: [52, "52%"],
          Ireland: [47, "47%"],
          Spain: [37, "37%"],
        }),
        panel("Feel they have a say (%)", 100, {
          Switzerland: [58, "58%"],
          Denmark: [44, "44%"],
          Norway: [35, "35%"],
          Finland: [46, "46%"],
          Ireland: [36, "36%"],
          Spain: [24, "24%"],
        }),
        panel("Wellbeing (World Happiness Report, 0–10)", 10, {
          Switzerland: [7.018, "7.018"],
          Denmark: [7.539, "7.539"],
          Norway: [7.242, "7.242"],
          Finland: [7.764, "7.764"],
          Ireland: [6.928, "6.928"],
          Spain: [6.54, "6.540"],
        }),
      ],
      caption:
        "Figure 3. Participation, trust and wellbeing in six European countries, ordered by their participatory democracy index. Each country's world ranking for wellbeing is shown in Table 1. Sources: V-Dem (Good God et al., 2026); OECD (2024); World Happiness Report 2026 (Helliwell et al., 2026).",
    },
    {
      type: "table",
      caption:
        "Table 1. Participatory democracy (V-Dem, 0–1), trust in government and sense of having a say (OECD, %), and wellbeing (World Happiness Report 2026, score and world ranking).",
      head: ["Country", "V-Dem", "Trust", "Voice", "Wellbeing", "Rank"],
      rows: [
        ["Switzerland", "0.82", "62%", "58%", "7.018", "10th"],
        ["Denmark", "0.71", "44%", "44%", "7.539", "3rd"],
        ["Norway", "0.70", "48%", "35%", "7.242", "6th"],
        ["Finland", "0.69", "52%", "46%", "7.764", "1st"],
        ["Ireland", "0.67", "47%", "36%", "6.928", "13th"],
        ["Spain", "0.62", "37%", "24%", "6.540", "41st"],
      ],
    },

    {
      type: "p",
      text: "On the whole, it seems obvious that restoring legitimacy through mechanisms of democratic participation is an urgent measure that Spain should adopt as soon as possible, but for it to be effective certain institutional guarantees must be met. European data show that democratic participation only strengthens legitimacy when it goes hand in hand with low corruption, a solid system of deliberation and a binding commitment that guarantees citizens real decision-making power (Dryzek et al., 2019; OECD, 2024). Otherwise, participation initiatives are very likely to be designed in a plebiscitary and polarising way, as happened, for example, with the United Kingdom's Brexit referendum (Norris & Inglehart, 2019), which can even deepen citizens' disaffection with democratic institutions and make discontent worse (Altman, 2019).",
    },
    {
      type: "cards",
      items: [
        { kicker: "01", title: "Low corruption", body: "Without institutional integrity, opening up participation does not restore lost trust." },
        { kicker: "02", title: "Solid deliberation", body: "Verified information and time to debate: the opposite of a polarising plebiscite." },
        { kicker: "03", title: "Binding commitment", body: "Citizens' decisions have real effects; otherwise, participation makes disaffection worse." },
      ],
      caption: "Sources: Dryzek et al. (2019); OECD (2024); Altman (2019).",
    },
    {
      type: "p",
      text: "Moreover, the data show that the countries with the highest levels of democratic participation, institutional trust and quality of life are not immune to the electoral advance of the far right either. In fact, in several of them these parties reach vote shares equal to or above the European average (Mudde, 2019; Rooduijn et al., 2024). As in Spain, the cause seems to lie in fear of immigration (Norris & Inglehart, 2019), amplified by the media and social networks, but by no means supported by the real data: demographic projections show that migrants offset natural population ageing and sustain the working-age population (CES, 2025; Eurostat, 2026), that they contribute more in taxes and social security than they receive in benefits, healthcare and education (OECD, 2021), and that the main variable explaining crime rates is not cultural origin, but age, urban concentration in segregated neighbourhoods and socio-economic status (Sánchez Barricarte, 2026).",
    },
    {
      type: "cards",
      items: [
        { kicker: "Demography", title: "They sustain the workforce", body: "Migrants offset the natural ageing of the population (CES, 2025; Eurostat, 2026)." },
        { kicker: "Public finances", title: "They contribute more than they receive", body: "They pay more in taxes and social security than they receive in benefits, healthcare and education (OECD, 2021)." },
        {
          kicker: "Crime",
          title: "Origin does not explain it",
          body: "Crime is explained by age, concentration in segregated neighbourhoods and socio-economic status (Sánchez Barricarte, 2026).",
        },
      ],
    },

    {
      type: "p",
      text: "Although deliberative democracy cannot, or at least not on its own, halt the electoral advance of the far right, it does prove able to moderate discourse, curb authoritarian political tendencies and prevent cuts to freedoms and civil rights (Dryzek et al. 2019; Farrell & Suiter, 2019). Mechanisms of democratic participation, such as institutionalised citizens' assemblies and the binding nature of collective decisions, are more necessary today than ever to restore the legitimacy of public institutions and to counter the rise of far-right discourse, which has recently turned into a harmful authoritarianism on a global scale in countries such as the United States or Argentina. Of course, these advances in democratic rights must be accompanied by strict regulation in every area that affects the proper functioning of democracy, such as the right to truthful information in the media and on social networks, or the defence of human rights, equality and political pluralism.",
    },
    {
      type: "p",
      text: "Not only public institutions but we as citizens, too, must stand guard against the infra-constitutional degradation of the social and democratic rule of law. The Constitution may, as it has often been criticised, lean too far towards stagnation in a society that demands constant modernisation, or it may at times have been used by certain political groups when it suited them. But that is precisely why we must assert its capacity to protect fundamental rights beyond the erosion caused by partisan interests and market dynamics. The only answer to hatred and disinformation is democracy.",
    },

    { type: "h2", id: "references", text: "References" },
    {
      type: "references",
      items: [
        { text: "Altman, D. (2019). _Citizenship and contemporary direct democracy_. Cambridge University Press.", href: "https://doi.org/10.1017/9781108634397" },
        {
          text: "Bayerlein, M., & Metten, A. (2023, December 19). _The anxious voter: Linking fears to right-wing populist voting_. The Loop – ECPR's Political Science Blog.",
          href: "https://theloop.ecpr.eu/the-anxious-voter-linking-fears-to-right-wing-populist-voting/",
        },
        {
          text: "Boomgaarden, H. G., & Vliegenthart, R. (2007). Explaining the rise of anti-immigrant parties: The role of news media content. _Electoral Studies_, _26_(2), 404–417.",
          href: "https://doi.org/10.1016/j.electstud.2006.10.018",
        },
        {
          text: "Consejo Económico y Social de España [CES]. (2025). _La realidad migratoria en España: prioridades para las políticas públicas_ [Migration in Spain: priorities for public policy] (Report 02/2025).",
          href: "https://www.ces.es/",
        },
        {
          text: "Centro de Investigaciones Sociológicas [CIS]. (2026a, July). _Encuesta sobre calidad democrática_ [Survey on the quality of democracy].",
          href: "https://www.cis.es/",
        },
        {
          text: "Centro de Investigaciones Sociológicas [CIS]. (2026b, December). _Encuesta sobre tendencias sociales (VI)_ [Survey on social trends (VI)] (Study No. 3586).",
          href: "https://www.cis.es/",
        },
        {
          text: "Couttenier, M., Hatte, S., Thoenig, M., & Vlachos, S. (2024). Anti-Muslim voting and media coverage of immigrant crimes. _The Review of Economics and Statistics_, _106_(2), 576–592.",
        },
        {
          text: "Dryzek, J. S., Bächtiger, A., Chambers, S., Cohen, J., Druckman, J. N., Felicetti, A., Fishkin, J. S., Farrell, D. M., Fung, A., Gutmann, A., Landemore, H., Mansbridge, J., Marien, S., Neblo, M. A., Niemeyer, S., Setälä, M., Slothuus, R., Suiter, J., Thompson, D., & Warren, M. E. (2019). The crisis of democracy and the science of deliberation. _Science_, _363_(6432), 1144–1146.",
          href: "https://doi.org/10.1126/science.aaw2694",
        },
        { text: "Eurostat. (2026). _Migration and migrant population statistics_. European Commission.", href: "https://ec.europa.eu/eurostat/" },
        {
          text: "Fad Juventud. (2026). _Entre el ruido y los datos: Una mirada a las temáticas donde se concentra la desinformación que afecta a la juventud_ [Between noise and data: a look at the topics where disinformation affecting young people is concentrated].",
          href: "https://www.fad.es/",
        },
        { text: "Farrell, D. M., & Suiter, J. (2019). _Reimagining democracy: Lessons in deliberative democracy from the Irish front line_. Cornell University Press." },
        { text: "Frey, B. S., & Stutzer, A. (2002). _Happiness and Economics: How the Economy and Institutions Affect Human Well-Being_. Princeton University Press." },
        {
          text: "Fundación de Estudios de Economía Aplicada [Fedea]. (2025). _Inmigración, mercado de trabajo y sostenibilidad fiscal en España_ [Immigration, the labour market and fiscal sustainability in Spain].",
          href: "https://fedea.net/",
        },
        {
          text: "Good God, A., Nord, M., & Lindberg, S. I. (2026). _Democracy report 2026: Unraveling the democratic era?_ V-Dem Institute, University of Gothenburg.",
          href: "https://www.v-dem.net/publications/democracy-reports/",
        },
        { text: "Hestermann, T. (2025). _Herkunft von Tatverdächtigen in deutschen Medien_ [Report on media coverage and crime]. Hochschule Macromedia." },
        {
          text: "Instituto Nacional de Estadística. (2026). _Estadística de Condenados: Adultos / Menores_ [Statistics on convicted persons: adults / minors].",
          href: "https://www.ine.es/",
        },
        {
          text: "Lachance, S., & Treger, C. (2026). Thinking ideologically: The limited role of left and right labels as policy shortcuts. _Public Opinion Quarterly_, _90_(3), 730–757.",
          href: "https://doi.org/10.1093/poq/nfag015",
        },
        {
          text: "Martínez, R., Gummà, E., & Rodríguez, A. (2026, October). _Un modelo económico que no llega a fin de mes: Percepciones ciudadanas sobre el coste de la vida y alternativas de política económica_ [An economic model that can't make ends meet: citizens' perceptions of the cost of living and economic policy alternatives]. Instituto de Investigación Urbana de Barcelona (IDRA).",
          href: "https://idrabcn.com/",
        },
        {
          text: "Ministerio del Interior. (2026). _Balance de criminalidad. Cuarto trimestre 2025_ [Crime report: fourth quarter 2025]. Secretaría de Estado de Seguridad.",
          href: "https://www.interior.gob.es/opencms/export/sites/default/.galleries/galeria-de-prensa/documentos-y-multimedia/balances-e-informes/2025/Balance-de-Criminalidad_Cuarto_Trimestre_2025.pdf",
        },
        { text: "Mudde, C. (2019). _The Far Right Today_. Polity Press." },
        { text: "Norris, P., & Inglehart, R. (2019). _Cultural Backlash: Trump, Brexit, and Authoritarian Populism_. Cambridge University Press.", href: "https://doi.org/10.1017/9781108595841" },
        {
          text: "Organisation for Economic Co-operation and Development [OECD]. (2024). _OECD Survey on Drivers of Trust in Public Institutions – 2024 Results: Building Trust in a Complex Policy Environment_. OECD Publishing.",
          href: "https://doi.org/10.1787/9a20554b-en",
        },
        { text: "Organisation for Economic Co-operation and Development [OECD]. (2021). _International Migration Outlook 2021_. OECD Publishing." },
        {
          text: "Rooduijn, M., Pirro, A. L. P., Halikiopoulou, D., Froio, C., Van Kessel, S., De Lange, S. L., Mudde, C., & Taggart, P. (2024). The PopuList: A database of populist, far-left, and far-right parties in Europe (Version 3.0). _European Journal of Political Research_, _63_(3), 969–981.",
          href: "https://doi.org/10.1111/1475-6765.12614",
        },
        {
          text: "Sánchez Barricarte, J. J. (2026). Análisis de los niveles de delincuencia de la población adulta en España según nacionalidad (2007-2023) [Analysis of crime levels among the adult population in Spain by nationality (2007–2023)]. _Revista Española de Investigaciones Sociológicas_, (195), 103–124.",
          href: "https://doi.org/10.5477/cis/reis.195.103-124",
        },
      ],
    },
  ],
};
