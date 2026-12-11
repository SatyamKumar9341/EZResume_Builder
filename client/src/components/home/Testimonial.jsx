import React from 'react'
import Title from './Title'

const Testimonial = () => {

    const cardsData = [
        {
            image: 'https://images.openai.com/static-rsc-4/adNFnMTL4xTLuNgTE7D84WhMNFW3EoHqIfGJvWiy2Nyr3qRx5TN-KC5YoFH-JMxRBDPcLZlG4meI2171zmTlyHl00TRyYKjqA7BwYDgqus4H47S0lpwgWNdXkOrV16QszZFAKx26f1qZTkcTeCSSkSjicGG_Ri5s4jgyk4y17XF9yH6424HfGjQ_Z6T6ImyA?purpose=fullsize',
            name: 'Rahul Sharma',
            handle: '@rahulsharma',
            fb: "Creating my first professional resume was so easy.",
        },
        {
            image: 'https://images.openai.com/static-rsc-4/Tu4_Ht7PiaJSLNaYkPkDjdVJs1toypcy64vJXH9-ufaJp2-pKZZidTGUDpAiKeUHXWmtAZvsPiESaycMyACNSWQmC7vAU747MeTJVrFm_pOUn-cXodzs-rsx9jdVftK5x5MdpK5pV7N9Q1b9gtXq0pqIZXrjFZJEOwZGcD4zKVuLSqGm1kROyRUveV5xpcLT?purpose=fullsize',
            name: 'Priya Verma',
            handle: '@priyaverma',
            fb: "The AI suggestions helped me improve my resume summary and describe my skills more effectively."
        },
        {
            image: 'https://images.openai.com/static-rsc-4/4HuQXcm9DzIKla-43mtTksDZushu5c26_Q4jUY2KEXYjwi7gNywjwO3erifv1rxBVgaVEljjP2JiBBLgL3eDepoolGhDStR1OwaQCpwGlmd6Fwvioxl_Jtnbx1CP0E1E01vZzJt7odGUhOBPtB-kEF12XnRib5Hl4sc2gVqRSBlsRUWw-KM-Cd9alAfuIAJ6?purpose=fullsize',
            name: 'Arjun Mehta',
            handle: '@arjunmehta',
            fb: "I could organize my projects, technical skills, and experience into one polished resume without spending hours formatting it."
        },
        {
            image: 'https://images.openai.com/static-rsc-4/m4epcoRaUW1nEr53xRIMnVheLfyhD_ZtSrjQECAxCvGmkm2EXvrJgHNQ3MwM7ibMvRp7aew10qfQppO9kzZGEaXPjYi99QAv44Ae434Ah_oG7pZ4ihAItrtb8io9cRAi3wlWb1chaOO8n91aNP69PyDUFr5ALW5PPTMcYOSxhkCuUNTT_l2WNY3jGFI_5VSG?purpose=fullsize',
            name: 'Ananya Singh',
            handle: '@ananyasingh',
            fb: "As a student with limited work experience, I found it helpful for presenting my education, projects, and skills professionally."
        },
        {
            image: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60',
            name: 'Aditya',
            handle: '@adisingh',
            fb: "The templates gave my resume a clean and professional look."
        },
    ];

    const CreateCard = ({ card }) => (
        <div className="p-4 rounded-lg mx-4 shadow hover:shadow-lg transition-all duration-200 w-72 shrink-0">
            <div className="flex gap-2">
                <img className="size-11 rounded-full" src={card.image} alt="User Image" />
                <div className="flex flex-col">
                    <div className="flex items-center gap-1">
                        <p>{card.name}</p>
                        <svg className="mt-0.5 fill-green-500" width="12" height="12" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd" d="M4.555.72a4 4 0 0 1-.297.24c-.179.12-.38.202-.59.244a4 4 0 0 1-.38.041c-.48.039-.721.058-.922.129a1.63 1.63 0 0 0-.992.992c-.071.2-.09.441-.129.922a4 4 0 0 1-.041.38 1.6 1.6 0 0 1-.245.59 3 3 0 0 1-.239.297c-.313.368-.47.551-.56.743-.213.444-.213.96 0 1.404.09.192.247.375.56.743.125.146.187.219.24.297.12.179.202.38.244.59.018.093.026.189.041.38.039.48.058.721.129.922.163.464.528.829.992.992.2.071.441.09.922.129.191.015.287.023.38.041.21.042.411.125.59.245.078.052.151.114.297.239.368.313.551.47.743.56.444.213.96.213 1.404 0 .192-.09.375-.247.743-.56.146-.125.219-.187.297-.24.179-.12.38-.202.59-.244a4 4 0 0 1 .38-.041c.48-.039.721-.058.922-.129.464-.163.829-.528.992-.992.071-.2.09-.441.129-.922a4 4 0 0 1 .041-.38c.042-.21.125-.411.245-.59.052-.078.114-.151.239-.297.313-.368.47-.551.56-.743.213-.444.213-.96 0-1.404-.09-.192-.247-.375-.56-.743a4 4 0 0 1-.24-.297 1.6 1.6 0 0 1-.244-.59 3 3 0 0 1-.041-.38c-.039-.48-.058-.721-.129-.922a1.63 1.63 0 0 0-.992-.992c-.2-.071-.441-.09-.922-.129a4 4 0 0 1-.38-.041 1.6 1.6 0 0 1-.59-.245A3 3 0 0 1 7.445.72C7.077.407 6.894.25 6.702.16a1.63 1.63 0 0 0-1.404 0c-.192.09-.375.247-.743.56m4.07 3.998a.488.488 0 0 0-.691-.69l-2.91 2.91-.958-.957a.488.488 0 0 0-.69.69l1.302 1.302c.19.191.5.191.69 0z" />
                        </svg>
                    </div>
                    <span className="text-xs text-slate-500">{card.handle}</span>
                </div>
            </div>
            <p className="text-sm py-4 text-gray-800">{card.fb}</p>
        </div>
    );



  return (
    <>
    <div id='testimonials' className='flex flex-col items-center my-10 scroll-mt-12'>
        <div className="flex items-center gap-2 text-sm text-violet-700 bg-violet-400/10 border border-violet-200 rounded-full px-4 py-2">
            <div className="relative flex size-3.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping duration-300"></span>
                <span className="relative inline-flex size-2 rounded-full bg-violet-600"></span>
            </div>
            <span>Testimonials</span>
        </div>
        <Title title="Don't just take our words"  description="Hear what our users say about us. We're always looking for ways to improve. If you have a positive experience with us, leave a review" />

    </div>
    <div className="marquee-row w-full mx-auto max-w-5xl overflow-hidden relative">
                <div className="absolute left-0 top-0 h-full w-20 z-10 pointer-events-none bg-gradient-to-r from-white to-transparent"></div>
                <div className="marquee-inner flex transform-gpu min-w-[200%] pt-10 pb-5">
                    {[...cardsData, ...cardsData].map((card, index) => (
                        <CreateCard key={index} card={card} />
                    ))}
                </div>
                <div className="absolute right-0 top-0 h-full w-20 md:w-40 z-10 pointer-events-none bg-gradient-to-l from-white to-transparent"></div>
            </div>

            <div className="marquee-row w-full mx-auto max-w-5xl overflow-hidden relative">
                <div className="absolute left-0 top-0 h-full w-20 z-10 pointer-events-none bg-gradient-to-r from-white to-transparent"></div>
                <div className="marquee-inner marquee-reverse flex transform-gpu min-w-[200%] pt-10 pb-5">
                    {[...cardsData, ...cardsData].map((card, index) => (
                        <CreateCard key={index} card={card} />
                    ))}
                </div>
                <div className="absolute right-0 top-0 h-full w-20 md:w-40 z-10 pointer-events-none bg-gradient-to-l from-white to-transparent"></div>
            </div>

            <style>{`
            @keyframes marqueeScroll {
                0% { transform: translateX(0%); }
                100% { transform: translateX(-50%); }
            }

            .marquee-inner {
                animation: marqueeScroll 25s linear infinite;
            }

            .marquee-reverse {
                animation-direction: reverse;
            }
        `}</style>


    </>
  )
}

export default Testimonial