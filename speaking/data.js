/* Konten statis jalur Speaking. STARTER = paper akses terbuka (CC-BY) yang sudah diverifikasi lewat OpenAlex;
   abstrak disematkan dengan tautan sumber dan lisensinya. */
var SPK_DATA = {
  SOURCES: [
    { id: "auto", nama: "Otomatis (OpenAlex, DOAJ, Crossref)" },
    { id: "openalex", nama: "OpenAlex" },
    { id: "doaj", nama: "DOAJ" },
    { id: "crossref", nama: "Crossref" }
  ],
  LESSONS: [
    { id: "kerangka", judul: "Kerangka: inti, poin, bukti",
      isi: [
        "Penjelasan yang terlalu inti biasanya hanya berisi kesimpulan. Pendengar tidak punya alasan untuk percaya atau tertarik karena tidak ada yang bisa mereka bayangkan.",
        "Pakai urutan tetap: (1) inti dalam satu kalimat, (2) tiga poin utama, (3) untuk tiap poin: klaim, bukti, dan contoh, (4) keterbatasan, (5) \"lalu apa\" bagi pekerjaan Anda.",
        "Tiga poin cukup. Satu poin tanpa bukti sama saja dengan kesimpulan, jadi isi kolom bukti di Penyusun sampai tidak ada yang kosong."
      ] },
    { id: "memilih", judul: "Memilih apa yang masuk",
      isi: [
        "Paper punya puluhan temuan. Anda tidak perlu menyebut semuanya. Tanyakan pada tiap temuan: apakah ini mengubah keputusan atau pemahaman pendengar saya?",
        "Pertahankan temuan yang paling kuat buktinya dan paling dekat dengan pekerjaan pendengar. Sisanya cukup disebut sekilas atau dilewati.",
        "Untuk atasan di rapat, mulai dari dampak (\"lalu apa\") lebih dulu, baru jelaskan bagaimana paper sampai ke sana."
      ] },
    { id: "detail", judul: "Mengembangkan detail",
      isi: [
        "Ada empat alat untuk mengembangkan sebuah poin: angka (berapa besar), contoh (kasus nyata), pembanding (dibanding apa), dan sebab (mengapa bisa begitu).",
        "Cari angka dan contoh itu di bagian Hasil dan Pembahasan, bukan di abstrak. Abstrak sudah ringkasan, jadi mengulangnya membuat penjelasan Anda tetap tipis.",
        "Cek diri: kalau pendengar bertanya \"maksudnya bagaimana?\" pada sebuah poin, poin itu belum cukup dikembangkan."
      ] },
    { id: "suara", judul: "Suara dan gaya tampil",
      isi: [
        "Tempo: bicara sedikit lebih lambat dari terasa wajar. Jeda satu detik setelah poin penting memberi waktu pendengar mencernanya.",
        "Intonasi: turunkan nada di akhir kalimat yang selesai, naikkan penekanan pada angka kunci. Kata pengisi (\"eh\", \"jadi\", \"nah\") berkurang bila Anda berani diam sejenak.",
        "Sikap: berdiri atau duduk tegak, pandang bergantian ke pendengar, tangan bebas. Rekam diri di ponsel dan dengarkan ulang; itu cara tercepat melihat kebiasaan sendiri."
      ] },
    { id: "tanya", judul: "Menjawab pertanyaan atasan",
      isi: [
        "Pertanyaan yang paling sering muncul: apa buktinya, seberapa besar dampaknya, apa bedanya dengan kondisi kita, dan apa yang harus dilakukan.",
        "Siapkan satu kalimat untuk tiap pertanyaan itu sebelum rapat. Perintah penilaian Claude juga meminta dua pertanyaan yang mungkin diajukan atasan; latih jawabannya.",
        "Bila tidak tahu, katakan apa yang Anda ketahui dan kapan Anda akan menjawab lengkap. Itu lebih dipercaya daripada menebak."
      ] }
  ],
  CEK: [
    { id: "tempo", label: "Tempo tidak terburu-buru" },
    { id: "jeda", label: "Ada jeda setelah poin penting" },
    { id: "intonasi", label: "Intonasi bervariasi, tidak datar" },
    { id: "pengisi", label: "Kata pengisi (eh, jadi, nah) sedikit" },
    { id: "buka", label: "Pembukaan langsung ke inti" },
    { id: "tutup", label: "Penutup menyebut dampak atau tindak lanjut" },
    { id: "sikap", label: "Sikap tubuh tegak dan terbuka" },
    { id: "mata", label: "Pandangan ke pendengar, tidak hanya ke catatan" }
  ],
  STARTER: [
  {
    "id": "W3033940652",
    "title": "A Survey of Road Traffic Congestion Measures towards a Sustainable and Resilient Transportation System",
    "year": 2020,
    "topik": "jalan",
    "url": "http://dx.doi.org/10.3390/su12114660",
    "license": "cc-by",
    "abstract": "Traffic congestion is a perpetual problem for the sustainability of transportation development. Traffic congestion causes delays, inconvenience, and economic losses to drivers, as well as air pollution. Identification and quantification of traffic congestion are crucial for decision-makers to initiate mitigation strategies to improve the overall transportation system’s sustainability. In this paper, the currently available measures are detailed and compared by implementing them on a daily and weekly traffic historical dataset. The results showed each measure showed significant variations in congestion states while indicating a similar congestion trend. The advantages and disadvantages of each measure are identified from the data analysis. This study summarizes the current road traffic congestion measures and provides a constructive insight into the development of a sustainable and resilient traffic management system."
  },
  {
    "id": "W3112288498",
    "title": "Deep Learning for Safe Autonomous Driving: Current Challenges and Future Directions",
    "year": 2020,
    "topik": "jalan",
    "url": "https://doi.org/10.1109/tits.2020.3032227",
    "license": "cc-by",
    "abstract": "Advances in information and signal processing technologies have a significant impact on autonomous driving (AD), improving driving safety while minimizing the efforts of human drivers with the help of advanced artificial intelligence (AI) techniques. Recently, deep learning (DL) approaches have solved several real-world problems of complex nature. However, their strengths in terms of control processes for AD have not been deeply investigated and highlighted yet. This survey highlights the power of DL architectures in terms of reliability and efficient real-time performance and overviews state-of-the-art strategies for safe AD, with their major achievements and limitations. Furthermore, it covers major embodiments of DL along the AD pipeline including measurement, analysis, and execution, with a focus on road, lane, vehicle, pedestrian, drowsiness detection, collision avoidance, and traffic sign detection through sensing and vision-based DL methods. In addition, we discuss on the performance of several reviewed methods by using different evaluation metrics, with critics on their pros and cons. Finally, this survey highlights the current issues of safe DL-based AD with a prospect of recommendations for future research, rounding up a reference material for newcomers and researchers willing to join this vibrant area of Intelligent Transportation Systems."
  },
  {
    "id": "W3022095849",
    "title": "Recent Research Progress of Unmanned Aerial Vehicle Regulation Policies and Technologies in Urban Low Altitude",
    "year": 2020,
    "topik": "penerbangan",
    "url": "https://doi.org/10.1109/access.2020.2987622",
    "license": "cc-by",
    "abstract": "With the rapid expansion in the number of Unmanned Aircraft Vehicles (UAVs) available and the development of modern technologies, the commercial applications of UAVs in urban areas, such as urban remote sensing (RS), express services, urban road traffic monitoring, urban police security, urban air shows and so on, have increased greatly. However, most UAVs, especially light and small civil UAVs, have been operating in low-altitude airspace, and a conflict may exist between increasing the number of UAVs and the limited low airspace. To promote low-altitude airspace resource development and to standardize the operation and management of UAVs in urban regions, some global laws and regulations and key technologies for urban low-altitude applications of UAVs have been implemented. This paper reviews the development of current policies and key technologies concerning safe and efficient operations of the light-and-small civil UAVs in low altitude in urban areas. Discussions are made progressively on measures and methods of airspace restriction, airspace structuring and air route planning in China primarily and the rest of world. After surveying the practical industry tests and the initial studies of air routes, the survey results indicate that the construction of air route networks is a scientific and effective measure to standardize and improve the efficiency of low-altitude UAV operations. From the view point of safety and efficiency, the most valuable direction for UAV regulation in urban regions involves deepening the research which largely relies on urban RS and Geographic Information System (GIS) technology, and application demonstrations of low-altitude public air route networks."
  },
  {
    "id": "W4379207479",
    "title": "Artificial Intelligence in Transportation Systems A Critical Review",
    "year": 2023,
    "topik": "kebijakan",
    "url": "https://doi.org/10.47672/ajce.1487",
    "license": "cc-by",
    "abstract": "Purpose: The purpose of the research is to investigate the role of machine learning (ML) and artificial intelligence (AI) in the growth of smart cities. It aims to understand how these technologies are being used to manage expanding metropolitan areas, boost economies, reduce energy consumption, and improve the living standards of residents. The study also aims to analyze the information flow associated with ICT in smart cities. Methodology: The methodology involves conducting a survey to identify the typical technologies used to support communication in smart cities. It also involves a systematic evaluation of current patterns in publications related to ICT in smart cities. The research utilizes ML and AI techniques to analyze and interpret the collected data. Findings: The findings of the study indicate that ML and AI play a significant role in various aspects of smart cities, particularly in the field of intelligent transportation systems. These technologies are utilized for tasks such as modeling and simulation, dynamic routing and congestion management, and intelligent traffic control. The research also reveals the application of ML and AI in other forms of transportation like air, rail, and road travel. Recommendations: Based on the findings, the study suggests that the agent computing paradigm is a powerful technology for the development of large-scale distributed systems, particularly in the context of geographically dispersed and dynamic transport systems. The research emphasizes the interoperability, flexibility, and extendibility of agent-based traffic control and management systems. It concludes by suggesting potential future research directions to effectively integrate agent technology into traffic and transportation systems."
  },
  {
    "id": "W3155205771",
    "title": "Decarbonization in Shipping Industry: A Review of Research, Technology Development, and Innovation Proposals",
    "year": 2021,
    "topik": "pelayaran",
    "url": "https://doi.org/10.3390/jmse9040415",
    "license": "cc-by",
    "abstract": "This review paper examines the possible pathways and possible technologies available that will help the shipping sector achieve the International Maritime Organization’s (IMO) deep decarbonization targets by 2050. There has been increased interest from important stakeholders regarding deep decarbonization, evidenced by market surveys conducted by Shell and Deloitte. However, deep decarbonization will require financial incentives and policies at an international and regional level given the maritime sector’s ~3% contribution to green house gas (GHG) emissions. The review paper, based on research articles and grey literature, discusses technoeconomic problems and/or benefits for technologies that will help the shipping sector achieve the IMO’s targets. The review presents a discussion on the recent literature regarding alternative fuels (nuclear, hydrogen, ammonia, methanol), renewable energy sources (biofuels, wind, solar), the maturity of technologies (fuel cells, internal combustion engines) as well as technical and operational strategies to reduce fuel consumption for new and existing ships (slow steaming, cleaning and coating, waste heat recovery, hull and propeller design). The IMO’s 2050 targets will be achieved via radical technology shift together with the aid of social pressure, financial incentives, regulatory and legislative reforms at the local, regional and international level."
  },
  {
    "id": "W4309577990",
    "title": "Digital transformation of maritime logistics: Exploring trends in the liner shipping segment",
    "year": 2022,
    "topik": "pelayaran",
    "url": "https://doi.org/10.1016/j.compind.2022.103811",
    "license": "cc-by",
    "abstract": "Rapidly evolving needs of shippers, rising competition, advancement in digital technologies and a quest to increase cost and operational efficiencies are all driving the digital transformation of maritime logistics. However, in contrast to other industries such as media, telecom, banking, retail and even other traffic modes, the often family-controlled and network-centric liner shipping industry has historically been conservative in adopting innovations; hence, it is still far behind in embracing digitalization. Based on semi-structured interviews with senior executives of liner shipping companies, this study explores the current digital maturity levels, the opportunities provided by digitalization and the underlying challenges that hinder its implementation in the liner shipping segment within the larger maritime logistics industry and identifies the essential leading strategies of digitalization in this segment. The digital maturity categories applied to liner shipping provide an opportunity for practitioners in this industry to evaluate their business functions’ digital maturity levels. Furthermore, based on interview data, digital transformation for the maritime logistics industry is defined, as well as 9 major barriers and 19 different pathways to digital transformation are identified. Understanding the key challenges and success factors in the industry is a key to approaching digitalization problems and developing a healthy digital transformation process."
  },
  {
    "id": "W4229007983",
    "title": "A literature review of Artificial Intelligence applications in railway systems",
    "year": 2022,
    "topik": "kereta",
    "url": "https://doi.org/10.1016/j.trc.2022.103679",
    "license": "cc-by",
    "abstract": "Nowadays it is widely accepted that Artificial Intelligence (AI) is significantly influencing a large number of domains, including railways. In this paper, we present a systematic literature review of the current state-of-the-art of AI in railway transport. In particular, we analysed and discussed papers from a holistic railway perspective, covering sub-domains such as maintenance and inspection, planning and management, safety and security, autonomous driving and control, revenue management, transport policy, and passenger mobility. This review makes an initial step towards shaping the role of AI in future railways and provides a summary of the current focuses of AI research connected to rail transport. We reviewed about 139 scientific papers covering the period from 2010 to December 2020. We found that the major research efforts have been put in AI for rail maintenance and inspection, while very limited or no research has been found on AI for rail transport policy and revenue management. The remaining sub-domains received mild to moderate attention. AI applications are promising and tend to act as a game-changer in tackling multiple railway challenges. However, at the moment, AI research in railways is still mostly at its early stages. Future research can be expected towards developing advanced combined AI applications (e.g. with optimization), using AI in decision making, dealing with uncertainty and tackling newly rising cybersecurity challenges."
  },
  {
    "id": "W3130618976",
    "title": "A Review of GPR Application on Transport Infrastructures: Troubleshooting and Best Practices",
    "year": 2021,
    "topik": "infrastruktur",
    "url": "https://doi.org/10.3390/rs13040672",
    "license": "cc-by",
    "abstract": "The non-destructive testing and diagnosis of transport infrastructures is essential because of the need to protect these facilities for mobility, and for economic and social development. The effective and timely assessment of structural health conditions becomes crucial in order to assure the safety of the transportation system and time saver protocols, as well as to reduce excessive repair and maintenance costs. Ground penetrating radar (GPR) is one of the most recommended non-destructive methods for routine subsurface inspections. This paper focuses on the on-site use of GPR applied to transport infrastructures, namely pavements, railways, retaining walls, bridges and tunnels. The methodologies, advantages and disadvantages, along with up-to-date research results on GPR in infrastructure inspection are presented herein. Hence, through the review of the published literature, the potential of using GPR is demonstrated, while the main limitations of the method are discussed and some practical recommendations are made."
  },
  {
    "id": "W3126913689",
    "title": "The climate change mitigation effects of daily active travel in cities",
    "year": 2021,
    "topik": "angkutan kota",
    "url": "https://doi.org/10.1016/j.trd.2021.102764",
    "license": "cc-by",
    "abstract": "Active travel (walking or cycling for transport) is considered the most sustainable and low carbon form of getting from A to B. Yet the net effects of changes in active travel on changes in mobility-related CO2 emissions are complex and under-researched. Here we collected longitudinal data on daily travel behavior, journey purpose, as well as personal and geospatial characteristics in seven European cities and derived mobility-related lifecycle CO2 emissions over time and space. Statistical modelling of longitudinal panel (n = 1849) data was performed to assess how changes in active travel, the ‘main mode’ of daily travel, and cycling frequency influenced changes in mobility-related lifecycle CO2 emissions. We found that changes in active travel have significant lifecycle carbon emissions benefits, even in European urban contexts with already high walking and cycling shares. An increase in cycling or walking consistently and independently decreased mobility-related lifecycle CO2 emissions, suggesting that active travel substituted for motorized travel – i.e. the increase was not just additional (induced) travel over and above motorized travel. To illustrate this, an average person cycling 1 trip/day more and driving 1 trip/day less for 200 days a year would decrease mobility-related lifecycle CO2 emissions by about 0.5 tonnes over a year, representing a substantial share of average per capita CO2 emissions from transport. The largest benefits from shifts from car to active travel were for business purposes, followed by social and recreational trips, and commuting to work or place of education. Changes to commuting emissions were more pronounced for those who were younger, lived closer to work and further to a public transport station. Even if not all car trips could be substituted by active travel the potential for decreasing emissions is considerable and significant. The study gives policy and practice the empirical evidence needed to assess climate change mitigation impacts of urban transport measures and interventions aimed at mode shift to more sustainable modes of transport. Investing in and promoting active travel whilst ‘demoting’ private car ownership and use should be a cornerstone of strategies to meet ‘net zero’ carbon targets, particularly in urban areas, while also reducing inequalities and improving public health and quality of urban life in a post-COVID-19 world."
  }
]
};
