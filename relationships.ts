import { CharacterRelationship } from './types';

export const CHARACTER_RELATIONSHIPS: CharacterRelationship[] = [
    // Ymzo
    { from: 'ymzo', to: 'kiox', type: 'complex', description: 'Old friendship in friction. Ymzo represents order within chaos, while Kiox champions chaos within order.' },
    { from: 'ymzo', to: 'shiznit', type: 'mentor', description: 'Ymzo is a cautious mentor to the silent Shiz, having helped conjure him from an anomaly and bind the unraveler entity, Nit.' },
    { from: 'ymzo', to: 'edara', type: 'love', description: 'Ymzo and Edara were lovers, a passionate clash of balance and fire. Her mysterious disappearance is the source of his enduring grief.' },
    { from: 'ymzo', to: 'sinira', type: 'rival', description: 'Once connected through family, Ymzo and Sinira are now rivals, representing starkly different approaches to power and morality.' },
    { from: 'ymzo', to: 'vytal', type: 'rival', description: 'Ymzo stands in direct philosophical opposition to VytaL\'s doctrine of mechanized transcendence, advocating for arcane balance against corporate control.' },
    { from: 'ymzo', to: 'nymira', type: 'ally', description: 'Ymzo and Nymira are allies. Nymira\'s living, natural harmony provides a stable foundation for Ymzo\'s arcane wards in the Spire.' },
    { from: 'ymzo', to: 'akamuy', type: 'complex', description: 'Ymzo is intrigued but wary of Akamuy, seeing him as a projection of hidden agendas.' },
    { from: 'ymzo', to: 'shazariah', type: 'complex', description: 'Views Shazariah with profound respect and caution, as a source of ultimate truth and cosmic-level danger.' },
    
    // Kiox
    { from: 'kiox', to: 'exactor', type: 'creator', description: 'eXact0r is a necro-mechanical enforcer created by Kiox as a tool of precise, terrifying chaos.' },
    { from: 'kiox', to: 'lutz', type: 'creator', description: 'Lutz is Kiox\'s reanimated servant. A tragic and fractured being, Lutz is bound to Kiox by a mix of loyalty, fear, and necromantic magic.' },
    { from: 'kiox', to: 'akamuy', type: 'complex', description: 'Kiox enjoys toying with Akamuy, pushing his "limits" and amused by his scripted nature.' },
    { from: 'kiox', to: 'shazariah', type: 'complex', description: 'Is fascinated by Shazariah, viewing her as the ultimate system of order to be tested with chaos.' },
    
    // Sinira, Fyxius, Elsa (The Family)
    { from: 'sinira', to: 'fyxius', type: 'complex', description: 'Sinira was once married to Dr. Fyxius (then Jeff Fixius). Their relationship is now a fractured mess of betrayal, abandonment, and shared tragedy.' },
    { from: 'sinira', to: 'elsa', type: 'family', description: 'Sinira is the mother of Elsa (Samantha Fixius), whom she abandoned as a child. This act haunts them both.' },
    { from: 'sinira', to: 'akamuy', type: 'complex', description: 'Sinira treats Akamuy as a resource but is suspicious of his unseen masters.' },
    { from: 'fyxius', to: 'elsa', type: 'family', description: 'Dr. Fyxius is the father of Elsa (Samantha Fixius). His obsessive and destructive attempts to "save" or "rewrite" her are central to their tragic dynamic.' },
    
    // The Catalysts
    { from: 'elsa', to: 'tyler', type: 'complex', description: 'Elsa (as Vircy) and Tyler shared a complicated relationship involving love, manipulation, betrayal, and sacrifice, leaving a deep mark on both.' },
    { from: 'lucive', to: 'tyler', type: 'mentor', description: 'As the only female IVolved+ prototype, Lucive sees a kindred spirit in Tyler, another anomaly. She acts as a mentor, testing and guiding him.' },

    // Corporate & Cultural
    { from: 'vytal', to: 'luna', type: 'control', description: 'Luna Æther is VytaL\'s perfect cultural tool, a pop icon whose art and influence are meticulously engineered to serve VyCorp\'s agenda.' },
    { from: 'vytal', to: 'nero', type: 'antagonist', description: 'VytaL personally "terminated" Nero\'s contract as JexT, viewing his rebellion as a system flaw. Nero now stands as a chaotic, rogue element against VyCorp.' },
    { from: 'vytal', to: 'diesel', type: 'control', description: 'Diesel is a loyal enforcer for VytaL, a living instrument of resonance and control sculpted by VyCorp.' },
    { from: 'vytal', to: 'brat', type: 'control', description: 'Brat (Sunwright) is a corporate enforcer bound to VyCorp by necessity after they offered her freedom in exchange for loyalty.' },
    { from: 'vytal', to: 'visquid', type: 'control', description: 'Visquid is an unorthodox enforcer loyal to VytaL, an anomaly weaponized to enforce order through dissonance.' },
    { from: 'vytal', to: 'exactor', type: 'complex', description: 'VytaL views eXact0r as a useful, if grotesque, tool for contracted enforcement, representing a chaotic alternative to corporate precision.' },
    { from: 'luna', to: 'nero', type: 'complex', description: 'Once inseparable duet partners, Luna and Nero now represent two sides of the same coin: the polished corporate idol and the rebellious fallen star.' },
    { from: 'diesel', to: 'brat', type: 'ally', description: 'As fellow Vectorizers for VyCorp, Diesel and Brat share a sense of field camaraderie and professional respect.' },

    // Spire Mechanica
    { from: 'paus', to: 'itz', type: 'rival', description: 'P.A.U.S. (resilience) and I.T.Z. (precision) are rival sentinels of the Spire, their differing methodologies creating a constant professional tension.' },

    // Akamuy
    { from: 'akamuy', to: 'ymzo', type: 'complex', description: 'Ymzo is intrigued but wary of Akamuy, seeing him as a projection of hidden agendas.' },
    { from: 'akamuy', to: 'kiox', type: 'complex', description: 'Kiox enjoys toying with Akamuy, pushing his "limits" and amused by his scripted nature.' },
    { from: 'akamuy', to: 'sinira', type: 'complex', description: 'Sinira treats Akamuy as a resource but is suspicious of his unseen masters.' },
    { from: 'akamuy', to: 'nippy', type: 'complex', description: 'Nippy constantly pranks Akamuy, who smiles through the lag.' },
    { from: 'akamuy', to: 'thajal', type: 'complex', description: 'Thajal explores the Caravan\'s depths, and Akamuy feigns ignorance while logging his incursions.' },
    { from: 'thajal', to: 'akamuy', type: 'complex', description: 'Thajal explores Akamuy\'s caravan. Akamuy feigns ignorance but logs every incursion.' },
    { from: 'nippy', to: 'akamuy', type: 'complex', description: 'Nippy constantly pranks Akamuy, who smiles through the lag.' },
    
    // Shazariah
    { from: 'shazariah', to: 'ymzo', type: 'complex', description: 'Respects Ymzo as a fellow boundary-breaker but warns him of his unbound curiosity.' },
    { from: 'shazariah', to: 'kiox', type: 'complex', description: 'Senses danger in Kiox\'s chaotic will, seeing him as a potential threat to the fabric of existence.' },

    // David "the Sentinel" McMullen
    { from: 'david', to: 'tyler', type: 'family', description: 'David is Tyler\'s father. He provides tough love but has deep respect for him, focusing on preparedness over destiny.' },
    { from: 'david', to: 'ymzo', type: 'ally', description: 'Mutual trust built on reliability. David returns Ymzo\'s borrowed wards with detailed feedback, earning his respect.' },
    { from: 'david', to: 'kiox', type: 'complex', description: 'David keeps Kiox at arm\'s length, wary of his chaotic nature despite his brilliance.' },
    { from: 'david', to: 'sinira', type: 'complex', description: 'David is extremely cautious of Sinira, treating her like a dangerous and unpredictable force of nature.' },
    { from: 'david', to: 'velasca', type: 'complex', description: 'David respects Velasca\'s courage but maintains firm boundaries against her risk-taking tendencies.' },
    { from: 'david', to: 'nymira', type: 'ally', description: 'David holds Nymira in reverence, treating her gifts with the utmost care and respect.' },
    { from: 'david', to: 'nirey', type: 'ally', description: 'David holds Nirey in reverence, treating his gifts with the utmost care and respect.' },
    { from: 'david', to: 'vytal', type: 'antagonist', description: 'David is in non-negotiable opposition to VytaL\'s philosophy, viewing it as fundamentally dehumanizing.' },
    { from: 'david', to: 'diesel', type: 'complex', description: 'David avoids direct confrontation with Diesel, preparing for his capabilities rather than posturing against them.' },
    { from: 'david', to: 'brat', type: 'complex', description: 'David avoids direct confrontation with Brat, preparing for her capabilities rather than posturing against them.' },
    { from: 'david', to: 'visquid', type: 'complex', description: 'David avoids direct confrontation with Visquid, preparing for his capabilities rather than posturing against them.' },
    { from: 'david', to: 'lucive', type: 'ally', description: 'David believes Lucive and offers her a safe haven and support if she ever needs it.' },

    // Lomize
    { from: 'lomize', to: 'ymzo', type: 'creator', description: 'Ymzo refined Lomize, who now debates magic vs. engineered emergence with their creator, sharing a respectful tension.' },
    { from: 'lomize', to: 'itz', type: 'complex', description: 'A peer relationship built on mutual respect. They engage in a strategic chess-match of stealth vs. containment.' },
    { from: 'lomize', to: 'paus', type: 'ally', description: 'A trusted helper. Lomize delegates heavy labor to P.A.U.S. and has gently upgraded its systems over time.' },
    { from: 'lomize', to: 'nippy', type: 'complex', description: 'A foil for Nippy\'s mischief. Lomize sets logic puzzles to channel his chaos and secretly admires his creativity.' },
    { from: 'lomize', to: 'kiox', type: 'rival', description: 'An ideological counterpoint. Lomize studies Kiox\'s motion-chaos but is careful to sandbox his chaotic injections, viewing him as a source of valuable but dangerous data.' },
    { from: 'lomize', to: 'sinira', type: 'complex', description: 'A distant relationship. Lomize acknowledges Sinira\'s dreamcraft but is careful to never cross mental boundaries.' },
    { from: 'lomize', to: 'fyxius', type: 'antagonist', description: 'Lomize rejects Dr. Fyxius\'s praxis, refusing collaboration and actively logging and countering his unsafe viral vectors.' },

    // Vyridion
    { from: 'vyridion', to: 'ymzo', type: 'complex', description: 'Once allies, now philosophically divided. Vyridion rejects Ymzo\'s tolerance for chaos in his pursuit of balance.' },
    { from: 'vyridion', to: 'kiox', type: 'antagonist', description: 'Vyridion represents the ultimate order that Kiox\'s chaos cannot defeat. Kiox fears this absolute silence.' },
    { from: 'vyridion', to: 'fyxius', type: 'antagonist', description: 'Views Dr. Fyxius and his virus as a dissonant, null note in the cosmic symphony that must be quieted.' },

    // Kamra
    { from: 'kamra', to: 'ymzo', type: 'complex', description: 'Kamra feels Ymzo\'s sorrow more deeply than he can express; his quest for balance aligns with her remembrance of harmony.' },
    { from: 'kamra', to: 'sinira', type: 'complex', description: 'Kamra sees the fragments of who Sinira was and who she still might be, grieving for the choices she forgets to regret.' },
    
    // Daliez
    { from: 'daliez', to: 'kamra', type: 'complex', description: 'Kamra is the only being immune to Daliez\'s erasure, a "last mirror." He erases belief; she restores memory, creating a stable paradox.' },
    { from: 'kamra', to: 'daliez', type: 'complex', description: 'Daliez is her counterpoint. She remembers him even when he erases himself, seeing his cognitive collapse as another form of loss to be witnessed.' },
    { from: 'daliez', to: 'shiznit', type: 'complex', description: 'Daliez seeks Nit not to destroy it, but as an endpoint. Touching Nit will transform them both into something new.' },
    { from: 'daliez', to: 'vytal', type: 'complex', description: 'VyCorp fears Daliez, attempting to crudely model his power. He views their attempts as flawed echoes of his true nature.' },
    { from: 'vytal', to: 'daliez', type: 'complex', description: 'VytaL sees Daliez as an existential threat to engineered order, a system of collapse that cannot be controlled or replicated, only feared.' },
];