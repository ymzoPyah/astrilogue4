// --- NOTE: This file is misnamed and contains the entire Survivor Mode feature set. ---
// It includes SurvivorHub, SurvivorCastSelect, SurvivorScreen, and all related sub-components.
// It also contains the GenesisModal for creating new characters.
// This structure should be refactored into a dedicated /survivor directory in the future.

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Character, SurvivorSeason, LogKind, LogEntry, SurvivorDossier, CharacterID, Bet, BetType, SurvivorSettings } from '../../types';
import { Spinner } from '../ui/Spinner';
import DropdownMenu from '../ui/DropdownMenu';
import { useAppContext } from '../../state/AppContext';

// --- SURVIVOR MODE COMPONENTS ---
// This file is repurposed to hold all components for the new Survivor Mode feature.

export const SurvivorHub: React.FC = () => {
    const { 
        allCharacters, characterMap, survivorSeasons, activeSurvivorSeason, handleStartSurvivorSeason,
        loadSession: onLoadSeason, // Alias to match local prop name
        deleteSession: onDeleteSeason, // Alias to match local prop name
        onExportSeason, onImportSeason, updateSurvivorSeason, handleMaterializeLogEntry,
        onGenerateSchemingNote, onPlaceBet, onSkipToDrama, onAudienceInfluence
    } = useAppContext();

    const [showCastSelect, setShowCastSelect] = useState(false);
    const importRef = useRef<HTMLInputElement>(null);

    const handleImportClick = () => importRef.current?.click();

    if (activeSurvivorSeason) {
        return <SurvivorScreen 
            season={activeSurvivorSeason} 
            allCharacters={allCharacters}
            characterMap={characterMap}
            onUpdateSeason={updateSurvivorSeason}
            onMaterializeLogEntry={handleMaterializeLogEntry}
            onGenerateSchemingNote={onGenerateSchemingNote}
            onPlaceBet={onPlaceBet}
            onSkipToDrama={onSkipToDrama}
            onAudienceInfluence={onAudienceInfluence}
        />;
    }

    if (showCastSelect) {
        return <SurvivorCastSelect allCharacters={allCharacters} onStartSeason={handleStartSurvivorSeason} />;
    }

    return (
        <div className="max-w-4xl mx-auto animate-[fadeIn_0.5s_ease-out]">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 text-transparent bg-clip-text">🔱 Survivor Mode</h2>
                <p className="text-gray-400 mt-2">Manage past seasons or start a new one.</p>
            </div>
            <div className="flex justify-center gap-4 mb-8">
                <button className="btn-primary" onClick={() => setShowCastSelect(true)}>+ New Season</button>
                <button className="btn-secondary" onClick={handleImportClick}>Import Season</button>
                <input type="file" ref={importRef} className="hidden" accept=".json" onChange={onImportSeason} />
            </div>
            <h3 className="text-xl font-bold text-purple-300 mb-4">Past Seasons</h3>
            {survivorSeasons.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                    <div className="text-5xl mb-4">📭</div>
                    <p>No seasons played yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {survivorSeasons.map(season => (
                        <div key={season.id} className="p-4 bg-white/5 border border-purple-500/20 rounded-lg flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <div className="font-bold text-purple-400">Season from {new Date(season.createdAt).toLocaleDateString()}</div>
                                <div className="text-xs text-gray-400">
                                    {season.completedAt ? `Champion: ${characterMap.get(season.champion!)?.name || 'Unknown'}` : `In Progress (Round ${season.round})`}
                                </div>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                <button className="btn-action" onClick={() => onLoadSeason(season.id)}>Load</button>
                                <button className="btn-action" onClick={() => onExportSeason(season.id)}>Export</button>
                                <button className="btn-action-danger" onClick={() => onDeleteSeason(season.id)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
             <style>{`
                .btn-action, .btn-action-danger { padding: 0.375rem 0.75rem; font-size: 0.875rem; border-width: 1px; border-radius: 0.375rem; transition: all 150ms; font-weight: 600; }
                .btn-action { background: rgba(168, 85, 247, 0.1); color: #a855f7; border-color: rgba(168, 85, 247, 0.5); }
                .btn-action:hover { background: rgba(168, 85, 247, 0.2); }
                .btn-action-danger { background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: rgba(239, 68, 68, 0.5); }
                .btn-action-danger:hover { background: rgba(239, 68, 68, 0.2); }
            `}</style>
        </div>
    );
};


// --- Cast Selection Screen ---
interface SurvivorCastSelectProps {
    allCharacters: Character[];
    onStartSeason: (castIds: string[], seed: string, openingBet: CharacterID | null, hostId: CharacterID) => void;
}

const SurvivorCastSelect: React.FC<SurvivorCastSelectProps> = ({ allCharacters, onStartSeason }) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [seed, setSeed] = useState(() => `SV-${Date.now()}`);
    const [openingBet, setOpeningBet] = useState<CharacterID | ''>('');
    const [hostId, setHostId] = useState<CharacterID | ''>('');

    const toggleCharacter = (id: string) => {
        if (id === hostId) return; // Cannot select host as a player
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(charId => charId !== id);
            }
            return [...prev, id];
        });
    };

    const handleStart = () => {
        if (selectedIds.length !== 12) {
            alert('Please select exactly 12 characters to start a season.');
            return;
        }
        if (!hostId) {
            alert('Please select a Host for the season.');
            return;
        }
        onStartSeason(selectedIds, seed, openingBet || null, hostId);
    };

    const handleRandomize = () => {
        const eligibleChars = allCharacters.filter(c => !c.isCustom); // Assuming hosts should be canon
        const shuffled = [...eligibleChars].sort(() => 0.5 - Math.random());
        const cast = shuffled.slice(0, 12).map(c => c.id);
        const availableHosts = shuffled.slice(12);
        setSelectedIds(cast);
        setHostId(availableHosts[0]?.id || '');
        setOpeningBet('');
    };
    
    const selectedCharacters = useMemo(() => allCharacters.filter(c => selectedIds.includes(c.id)), [selectedIds, allCharacters]);
    const availableForCast = useMemo(() => allCharacters.filter(c => c.id !== hostId), [allCharacters, hostId]);
    const availableForHost = useMemo(() => allCharacters.filter(c => !selectedIds.includes(c.id)), [allCharacters, selectedIds]);


    return (
        <div className="max-w-7xl mx-auto animate-[fadeIn_0.5s_ease-out]">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 text-transparent bg-clip-text">
                    🔱 Survivor Mode: Cast Selection
                </h2>
                <p className="text-gray-400 mt-2">Assemble your cast of 12 characters and select a host.</p>
            </div>

            <div className="p-4 mb-8 bg-black/30 border border-purple-500/20 rounded-xl flex flex-wrap items-center justify-center gap-4 sticky top-24 z-10">
                <button className="btn-secondary" onClick={handleRandomize}>🎲 Randomize</button>
                <select value={hostId} onChange={e => setHostId(e.target.value)} className="input-filter">
                    <option value="">-- Select Host --</option>
                    {availableForHost.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input
                    type="text"
                    value={seed}
                    onChange={e => setSeed(e.target.value)}
                    className="input-filter"
                    placeholder="Season Seed"
                />
                {selectedIds.length === 12 && (
                    <select value={openingBet} onChange={e => setOpeningBet(e.target.value)} className="input-filter">
                        <option value="">-- Place Opening Bet --</option>
                        {selectedCharacters.map(c => <option key={c.id} value={c.id}>Winner: {c.name}</option>)}
                    </select>
                )}
                <button className="btn-primary" onClick={handleStart} disabled={selectedIds.length !== 12 || !hostId}>
                    Start Season ({selectedIds.length}/12)
                </button>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
                {availableForCast.map(char => (
                    <CharacterCardSelect
                        key={char.id}
                        character={char}
                        isSelected={selectedIds.includes(char.id)}
                        onClick={() => toggleCharacter(char.id)}
                    />
                ))}
            </div>
            <style>{`
                .input-filter {
                    padding: 0.75rem 1.5rem; border-radius: 9999px; cursor: pointer; transition: all 0.3s; font-size: 1rem; font-weight: 600;
                    background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(168, 85, 247, 0.3); color: white; -webkit-appearance: none; 
                }
                .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
            `}</style>
        </div>
    );
};

const CharacterCardSelect: React.FC<{ character: Character; isSelected: boolean; onClick: () => void; }> = ({ character, isSelected, onClick }) => (
    <div
        className={`p-2 bg-[#100c1c] border-2 rounded-xl cursor-pointer text-center w-[120px] aspect-[3/4] transition-all duration-300 ${isSelected ? 'border-purple-400 scale-105 shadow-lg shadow-purple-900/50' : 'border-white/10'}`}
        onClick={onClick}
    >
        <div className="text-4xl h-16 flex items-center justify-center" style={{ filter: `drop-shadow(0 0 10px ${character.color})` }}>
            {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-14 h-14 object-contain rounded-full" /> : character.avatar}
        </div>
        <div className="mt-1">
            <div className="font-bold text-sm" style={{ color: character.color }}>{character.name}</div>
            <div className="text-[10px] text-gray-400 h-8 flex items-center justify-center">{character.title}</div>
        </div>
    </div>
);


// --- Main Survivor Screen ---
interface SurvivorScreenProps {
    season: SurvivorSeason;
    allCharacters: Character[];
    characterMap: Map<CharacterID, Character>;
    onUpdateSeason: (seasonId: string, updates: Partial<SurvivorSeason> | ((s: SurvivorSeason) => Partial<SurvivorSeason>)) => void;
    onMaterializeLogEntry: (logEntryId: string) => void;
    onGenerateSchemingNote: (charId: CharacterID) => void;
    onPlaceBet: (type: BetType, target: CharacterID) => void;
    onSkipToDrama: () => void;
    onAudienceInfluence: (power: 'save' | 'tie' | 'reveal', targetId?: CharacterID) => void;
}

const SurvivorScreen: React.FC<SurvivorScreenProps> = (props) => {
    const { season, allCharacters, characterMap, onUpdateSeason, onMaterializeLogEntry, onGenerateSchemingNote, onPlaceBet, onSkipToDrama, onAudienceInfluence } = props;
    const [selectedSidebarCharId, setSelectedSidebarCharId] = useState<CharacterID | null>(null);
    const [loadingEntryId, setLoadingEntryId] = useState<string | null>(null);
    const [loadingNoteCharId, setLoadingNoteCharId] = useState<CharacterID | null>(null);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [activeStatsView, setActiveStatsView] = useState<'log' | 'stats'>('log');
    
    const activeMainView = season.activeMainView || 'log';

    const logContainerRef = useRef<HTMLDivElement>(null);

    const handleMaterialize = async (id: string) => {
        setLoadingEntryId(id);
        await onMaterializeLogEntry(id);
        setLoadingEntryId(null);
    };

    const handleGenerateNote = async (id: CharacterID) => {
        setLoadingNoteCharId(id);
        await onGenerateSchemingNote(id);
        setLoadingNoteCharId(null);
    }
    
    const handleGoToBookmark = (logEntryId: string) => {
        onUpdateSeason(season.id, { activeMainView: 'log' });
        setTimeout(() => {
            logContainerRef.current?.querySelector(`#log-entry-${logEntryId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    };

    const handleUpdateSettings = (updates: Partial<SurvivorSettings>) => {
        onUpdateSeason(season.id, { settings: { ...season.settings, ...updates, toggles: { ...season.settings.toggles, ...updates.toggles } } });
    };

    return (
        <div className="h-[calc(100vh-10rem)] flex gap-4 text-white animate-[fadeIn_0.5s_ease-out] relative">
            {/* Left Column: Game Log / Stats */}
            <div className="w-1/3 lg:w-1/4 bg-black/30 border border-purple-500/20 rounded-xl p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h3 className="text-xl font-bold text-purple-300">
                        {activeStatsView === 'log' ? 'Game Log' : 'Stats'}
                    </h3>
                    {season.phase === 'finished' && season.settings.toggles.postSeasonStats && (
                        <button onClick={() => setActiveStatsView(v => v === 'log' ? 'stats' : 'log')} className="btn-secondary text-xs px-2 py-1">
                            {activeStatsView === 'log' ? 'View Stats' : 'View Log'}
                        </button>
                    )}
                </div>
                {activeStatsView === 'log' ? (
                    <GameLog season={season} log={season.gameLog} characterMap={characterMap} onMaterialize={handleMaterialize} loadingEntryId={loadingEntryId} containerRef={logContainerRef} />
                ) : (
                    season.seasonStats && <PostSeasonStatsDashboard season={season} characterMap={characterMap} />
                )}
            </div>

            {/* Center Column: Main Content */}
            <div className="flex-1 bg-black/30 border border-purple-500/20 rounded-xl p-4 flex flex-col">
                <SurvivorHeaderControls 
                    season={season} 
                    onUpdateSeason={onUpdateSeason} 
                    onSkipToDrama={onSkipToDrama}
                    onGoToBookmark={handleGoToBookmark}
                    onOpenSettings={() => setIsSettingsModalOpen(true)}
                />
                <CostControlBar season={season} />
                <div className="flex items-center justify-center gap-4 mb-2">
                    <button onClick={() => onUpdateSeason(season.id, { activeMainView: 'log' })} className={`btn-secondary text-xs px-4 py-1 ${activeMainView === 'log' ? '!bg-purple-500/50' : ''}`}>Events</button>
                    <button onClick={() => onUpdateSeason(season.id, { activeMainView: 'graph' })} className={`btn-secondary text-xs px-4 py-1 ${activeMainView === 'graph' ? '!bg-purple-500/50' : ''}`}>Social Web</button>
                </div>
                {activeMainView === 'log' ? <MainContent season={season} characterMap={characterMap} /> : <SocialGraph season={season} characterMap={characterMap} />}
                <div className="flex-shrink-0 mt-auto space-y-2">
                    {season.settings.toggles.audienceInfluence && <AudienceInfluencePanel season={season} onAudienceInfluence={onAudienceInfluence} characterMap={characterMap} />}
                    <BetTracker season={season} onPlaceBet={onPlaceBet} characterMap={characterMap} />
                </div>
            </div>

            {/* Right Column: Survivor Sidebar */}
            <div className="w-1/3 lg:w-1/4 bg-black/30 border border-purple-500/20 rounded-xl p-4 flex flex-col">
                 <h3 className="text-xl font-bold text-purple-300 mb-4 flex-shrink-0">Cast</h3>
                <div className="flex-1 overflow-y-auto pr-2 themed-scrollbar">
                    <SurvivorSidebar 
                        season={season}
                        characterMap={characterMap}
                        selectedCharId={selectedSidebarCharId}
                        onSelectChar={setSelectedSidebarCharId}
                        onGenerateNote={onGenerateSchemingNote}
                        loadingNoteCharId={loadingNoteCharId}
                    />
                </div>
            </div>
            <HostDisplay season={season} characterMap={characterMap} />
            {isSettingsModalOpen && (
                <SurvivorSettingsModal
                    isOpen={isSettingsModalOpen}
                    onClose={() => setIsSettingsModalOpen(false)}
                    settings={season.settings}
                    onUpdateSettings={handleUpdateSettings}
                />
            )}
            <style>{`
                .survivor-dropdown-item {
                    display: block; width: 100%; padding: 0.5rem 1rem; text-align: left;
                    font-size: 0.8rem; color: #d1d5db; background: none; border: none; cursor: pointer;
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                }
                .survivor-dropdown-item:hover { background-color: rgba(168, 85, 247, 0.2); color: white; }

                .themed-scrollbar::-webkit-scrollbar { width: 8px; }
                .themed-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .themed-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #A27BFF;
                    border-radius: 4px;
                    border: 2px solid transparent;
                    background-clip: content-box;
                }
                .themed-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #FF52C6; }
            `}</style>
        </div>
    );
};

// --- Screen Sub-components ---

// A simple typewriter effect hook
const useTypewriter = (text: string, speed = 40) => {
    const [displayText, setDisplayText] = useState('');
    useEffect(() => {
        if (!text) return;
        setDisplayText(''); // Reset on new line
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayText(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);
        return () => clearInterval(timer);
    }, [text, speed]);
    return displayText;
};

const HostDisplay: React.FC<{ season: SurvivorSeason; characterMap: Map<string, Character> }> = ({ season, characterMap }) => {
    const commentary = season.hostCommentary;
    const displayedText = useTypewriter(commentary?.line || '');

    if (!commentary || !commentary.isSpeaking) {
        // Render a dormant version if host exists but is not speaking
        if (season.hostId && characterMap) {
            const character = characterMap.get(season.hostId);
            if (character) {
                 return (
                    <div className="absolute bottom-4 left-4 z-20 flex items-end gap-3 opacity-50 transition-opacity hover:opacity-100">
                        <div
                            className="w-20 h-20 rounded-full bg-[#100c1c] flex items-center justify-center text-4xl overflow-hidden border-2"
                            style={{ borderColor: `${character.color}80` }}
                        >
                            {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
                        </div>
                    </div>
                );
            }
        }
        return null; 
    }
    const { character } = commentary;


    return (
        <div className="absolute bottom-4 left-4 z-20 flex items-end gap-3 animate-[slideIn_0.5s_ease-out]">
            <div
                className="w-24 h-24 rounded-full bg-[#100c1c] flex items-center justify-center text-5xl overflow-hidden border-4 transition-all duration-300"
                style={{
                    borderColor: character.color,
                    boxShadow: `0 0 20px ${character.color}, 0 0 8px ${character.color} inset`,
                }}
            >
                {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
            </div>
            <div className="mb-2 p-4 max-w-xs bg-black/80 backdrop-blur-sm border border-purple-400/50 rounded-xl rounded-bl-none shadow-lg">
                <p className="font-bold text-sm mb-1" style={{ color: character.color }}>{character.name}</p>
                <p className="text-sm text-white italic">"{displayedText}"</p>
            </div>
        </div>
    );
};


const SocialGraph: React.FC<{ season: SurvivorSeason, characterMap: Map<CharacterID, Character> }> = ({ season, characterMap }) => {
    const activeDossiers = useMemo(() => season.cast.map(id => season.dossiers[id]).filter(d => !d.eliminatedRound), [season]);

    const positions = useMemo(() => {
        const posMap = new Map<CharacterID, { x: number; y: number }>();
        const numChars = activeDossiers.length;
        if (numChars === 0) return posMap;
        const radius = 40;
        const center = { x: 50, y: 50 };

        activeDossiers.forEach((dossier, i) => {
            const angle = (i / numChars) * 2 * Math.PI - (Math.PI / 2); // Start at top
            const x = center.x + radius * Math.cos(angle);
            const y = center.y + radius * Math.sin(angle);
            posMap.set(dossier.charId, { x, y });
        });
        return posMap;
    }, [activeDossiers]);

    const rivalryPairs = useMemo(() => {
        const pairs = new Set<string>();
        activeDossiers.forEach(d => {
            d.rivalries.forEach(rivalId => {
                const sortedPair = [d.charId, rivalId].sort().join('-');
                pairs.add(sortedPair);
            });
        });
        return Array.from(pairs).map(p => p.split('-'));
    }, [activeDossiers]);

    if (activeDossiers.length < 2) {
        return <div className="flex-1 flex items-center justify-center text-gray-500">Not enough players for a social graph.</div>
    }

    return (
        <div className="flex-1 relative w-full h-full animate-[fadeIn_0.5s]">
            <svg className="absolute inset-0 w-full h-full">
                {/* Alliance Lines */}
                {season.alliances.map(alliance => {
                    if (alliance.members.length < 2) return null;
                    const alliancePath = alliance.members.map(m => positions.get(m)).filter(Boolean);
                    if (alliancePath.length < 2) return null;
                    // Draw lines between all members
                    const lines = [];
                    for(let i=0; i < alliancePath.length; i++){
                        for(let j=i+1; j < alliancePath.length; j++){
                            lines.push(<line key={`${alliance.id}-${i}-${j}`} x1={`${alliancePath[i]!.x}%`} y1={`${alliancePath[i]!.y}%`} x2={`${alliancePath[j]!.x}%`} y2={`${alliancePath[j]!.y}%`} stroke="#4ade80" strokeWidth="3" strokeOpacity="0.7" />);
                        }
                    }
                    return lines;
                })}
                {/* Rivalry Lines */}
                {rivalryPairs.map(([id1, id2]) => {
                    const pos1 = positions.get(id1);
                    const pos2 = positions.get(id2);
                    if (pos1 && pos2) {
                        return <line key={`rival-${id1}-${id2}`} x1={`${pos1.x}%`} y1={`${pos1.y}%`} x2={`${pos2.x}%`} y2={`${pos2.y}%`} stroke="#f87171" strokeWidth="3" strokeOpacity="0.7" strokeDasharray="5,5" />;
                    }
                    return null;
                })}
            </svg>

            {activeDossiers.map(dossier => {
                const char = characterMap.get(dossier.charId);
                const pos = positions.get(dossier.charId);
                if (!char || !pos) return null;
                return (
                    <div key={char.id} className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" style={{ left: `${pos.x}%`, top: `${pos.y}%`}}>
                        <div className="text-4xl w-14 h-14 rounded-full flex items-center justify-center overflow-hidden border-2 border-purple-500/50 bg-[#100c1c]">
                            {char.avatarUrl ? <img src={char.avatarUrl} alt={char.name} className="w-full h-full object-contain" /> : char.avatar}
                        </div>
                        <span className="mt-1 text-xs font-bold text-white bg-black/50 px-1 rounded" style={{color: char.color}}>{char.name}</span>
                    </div>
                );
            })}
        </div>
    );
};

const CostControlBar: React.FC<{ season: SurvivorSeason }> = ({ season }) => {
    const { tokensUsedThisRound, settings } = season;
    const roundCap = settings.tokenPolicy.roundCap;
    const used = tokensUsedThisRound || 0;
    const percent = roundCap > 0 ? (used / roundCap) * 100 : 0;

    return (
        <div className="flex-shrink-0 mb-4 bg-black/20 p-2 rounded-lg text-xs">
            <div className="flex justify-between items-center mb-1 px-1">
                <span className="font-bold text-gray-400">Round Budget</span>
                <span className={`font-bold ${percent > 85 ? 'text-red-400' : 'text-gray-300'}`}>
                    {used.toLocaleString()} / {roundCap.toLocaleString()} tokens
                </span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-300 ${percent > 85 ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-cyan-500'}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
};

const SurvivorHeaderControls: React.FC<{ season: SurvivorSeason, onUpdateSeason: SurvivorScreenProps['onUpdateSeason'], onSkipToDrama: () => void, onGoToBookmark: (id: string) => void, onOpenSettings: () => void }> = ({ season, onUpdateSeason, onSkipToDrama, onGoToBookmark, onOpenSettings }) => {
    const speeds: (1 | 2 | 5 | typeof Infinity)[] = [1, 2, 5, Infinity];
    return (
        <div className="flex-shrink-0 mb-4 flex justify-between items-center bg-black/20 p-2 rounded-lg flex-wrap gap-2">
            <div className="flex items-center gap-2">
                <button className="btn-secondary px-3 py-1 text-xs" onClick={() => onUpdateSeason(season.id, { isPaused: !season.isPaused })}>
                    {season.isPaused ? '▶️ Resume' : '⏸️ Pause'}
                </button>
                <button className="btn-secondary px-3 py-1 text-xs" onClick={onSkipToDrama} disabled={!!season.skippingToBookmark}>
                    {season.skippingToBookmark ? 'Skipping...' : '⏭️ Skip to Drama'}
                </button>
                 <DropdownMenu trigger={<button className="btn-secondary px-3 py-1 text-xs">Bookmarks ({season.bookmarks.length})</button>}>
                    {season.bookmarks.length > 0 ? (
                        [...season.bookmarks].reverse().map(bookmark => (
                            <button key={bookmark.id} className="survivor-dropdown-item" title={bookmark.description} onClick={() => onGoToBookmark(bookmark.logEntryId)}>
                                R{bookmark.round}: {bookmark.description}
                            </button>
                        ))
                    ) : <span className="survivor-dropdown-item text-gray-500">No drama yet...</span>}
                </DropdownMenu>
                <button className="btn-secondary px-3 py-1 text-xs" onClick={onOpenSettings}>Settings</button>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">SPEED:</span>
                {speeds.map(speed => (
                    <button 
                        key={speed}
                        onClick={() => onUpdateSeason(season.id, { settings: { ...season.settings, speed }})}
                        className={`px-3 py-1 text-xs rounded-full ${season.settings.speed === speed ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
                    >
                        {speed === Infinity ? '∞' : `${speed}x`}
                    </button>
                ))}
            </div>
        </div>
    );
};

const TribunalDebateView: React.FC<{ season: SurvivorSeason, characterMap: Map<string, Character> }> = ({ season, characterMap }) => {
    const { tribunalDebate, tribunalDebateIndex, speakingDebateCharacterId } = season;
    if (!tribunalDebate) {
        return <div className="text-center text-gray-400">The tribe gathers...</div>;
    }

    const participants = useMemo(() => {
        const participantNames = new Set(tribunalDebate.map(d => d.speaker_name));
        return Array.from(characterMap.values()).filter(c => participantNames.has(c.name));
    }, [tribunalDebate, characterMap]);

    const currentLine = tribunalDebateIndex != null && tribunalDebateIndex < tribunalDebate.length ? tribunalDebate[tribunalDebateIndex] : null;

    return (
        <div className="flex flex-col items-center justify-center h-full animate-[fadeIn_0.5s_ease-out]">
            <h3 className="text-2xl font-bold text-purple-300 mb-4">Tribal Council</h3>
            <div className="flex justify-center gap-4 mb-8">
                {participants.map(char => {
                    const isSpeaking = speakingDebateCharacterId === char.id;
                    return (
                        <div key={char.id} className={`flex flex-col items-center transition-all duration-300 ${isSpeaking ? 'scale-110' : 'opacity-60'}`}>
                            <div className="text-5xl w-16 h-16 rounded-full flex items-center justify-center overflow-hidden border-2" style={{ borderColor: isSpeaking ? char.color : 'transparent', filter: `drop-shadow(0 0 10px ${isSpeaking ? char.color : 'transparent'})` }}>
                                {char.avatarUrl ? <img src={char.avatarUrl} alt={char.name} className="w-full h-full object-contain" /> : char.avatar}
                            </div>
                            <p className="text-sm font-bold mt-1" style={{ color: char.color }}>{char.name}</p>
                        </div>
                    )
                })}
            </div>
            
            {currentLine && (
                <div className="text-center p-4 bg-black/30 rounded-lg min-h-[80px]">
                    <p className="text-xl italic text-white">"{currentLine.line}"</p>
                </div>
            )}
        </div>
    );
};

const MainContent: React.FC<{ season: SurvivorSeason, characterMap: Map<string, Character> }> = ({ season, characterMap }) => {
    const phaseName = season.phase.charAt(0).toUpperCase() + season.phase.slice(1).replace(/_/g, ' ');

    if (season.phase === 'tribunal') {
        return <TribunalDebateView season={season} characterMap={characterMap} />;
    }

    if (season.phase === 'trial_in_progress' || season.phase === 'trial_end') {
        return <TrialMiniGameView season={season} characterMap={characterMap} />;
    }
    
    if (season.phase === 'elimination_reveal') {
        const eliminatedChar = season.justEliminatedId ? characterMap.get(season.justEliminatedId) : null;
        return (
            <div className="flex-1 text-center flex flex-col items-center justify-center p-4 animate-[fadeIn_0.5s]">
                <div className="text-sm uppercase font-bold text-red-400">Eliminated</div>
                <div className="text-7xl w-24 h-24 my-4 rounded-full flex items-center justify-center overflow-hidden border-2 border-red-500/50 bg-[#100c1c]" style={{ filter: `drop-shadow(0 0 15px #ef4444)` }}>
                    {eliminatedChar?.avatarUrl ? <img src={eliminatedChar.avatarUrl} alt={eliminatedChar.name} className="w-full h-full object-contain" /> : eliminatedChar?.avatar}
                </div>
                <h2 className="text-5xl font-bold" style={{ color: eliminatedChar?.color }}>{eliminatedChar?.name}</h2>
                <p className="text-gray-400 mt-2">has been voted out of the game.</p>
            </div>
        )
    }

    if (season.phase === 'advantage_play') {
        return (
            <div className="flex-1 text-center flex flex-col items-center justify-center p-4 animate-[fadeIn_0.5s]">
                <div className="text-sm uppercase font-bold text-purple-400">Tribal Council</div>
                <h2 className="text-3xl font-bold mb-4">Advantage Play</h2>
                <p className="text-gray-400">The tribe considers if any advantages will be played...</p>
            </div>
        )
    }

    if (season.phase === 'finale' || (season.phase === 'finished' && season.champion)) {
        const champion = characterMap.get(season.champion!);
        return (
            <div className="text-2xl text-center flex-1 flex flex-col items-center justify-center">
                <div className="text-7xl mb-4 animate-[glow_3s_ease-in-out_infinite]" style={{ animationName: 'glow' }}>🏆</div>
                <p className="text-lg text-gray-400">Congratulations to the Sole Survivor:</p>
                <p className="font-black text-5xl text-yellow-400 mt-4" style={{textShadow: '0 0 20px #facc15'}}>{champion?.name}</p>
            </div>
        );
    }
    
    if(season.phase === 'finale_speech' || season.phase === 'jury_vote' || season.phase === 'host_finale_open') {
        return <JuryVoteReveal season={season} characterMap={characterMap} />;
    }

    // Default view
    return (
        <div className="flex-1 text-center flex flex-col items-center justify-center p-4">
            <div className="text-sm uppercase font-bold text-purple-400">Round {season.round}</div>
            <h2 className="text-3xl font-bold mb-4">{phaseName}</h2>
            {season.phase === 'vote' && <VoteReveal season={season} characterMap={characterMap} />}
        </div>
    );
};

const TrialMiniGameView: React.FC<{ season: SurvivorSeason, characterMap: Map<CharacterID, Character> }> = ({ season, characterMap }) => {
    const { currentTrial, currentTrialRun } = season;
    if (!currentTrial || !currentTrialRun) {
        return <div className="flex-1 flex items-center justify-center text-gray-500">Preparing the trial...</div>;
    }
    
    const sortedRun = useMemo(() => {
        const active = currentTrialRun.filter(p => p.status === 'active').sort((a,b) => b.progress - a.progress);
        const out = currentTrialRun.filter(p => p.status === 'out').sort((a,b) => b.progress - a.progress);
        return [...active, ...out];
    }, [currentTrialRun]);

    return (
        <div className="flex-1 flex flex-col p-4 animate-[fadeIn_0.5s] overflow-hidden">
            <div className="text-center mb-6 flex-shrink-0">
                <h2 className="text-3xl font-bold text-purple-300">Trial: {currentTrial.name}</h2>
                <p className="text-sm text-gray-400 italic">"{currentTrial.description}"</p>
            </div>
            
            <div className="w-full max-w-2xl mx-auto space-y-2 flex-1 overflow-y-auto pr-2 themed-scrollbar">
                {sortedRun.map((participant, index) => {
                    const character = characterMap.get(participant.charId);
                    if (!character) return null;
                    const isWinning = index === 0 && participant.progress > 0 && participant.status === 'active';
                    const isOut = participant.status === 'out';
                    return (
                        <div key={participant.charId} className={`p-2 bg-black/30 rounded-lg border-2 transition-all duration-300 ${isWinning ? 'border-yellow-400' : 'border-transparent'} ${isOut ? 'opacity-30' : ''}`}>
                            <div className="flex items-center gap-3">
                                <div className="text-3xl w-10 h-10 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-baseline">
                                        <span className="font-bold text-sm" style={{color: character.color}}>{character.name}</span>
                                        {isWinning && <span className="text-xs font-bold text-yellow-400 animate-pulse">LEADING</span>}
                                    </div>
                                    <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden mt-1">
                                        <div className="h-full rounded-full" style={{ width: `${participant.progress}%`, backgroundColor: character.color, transition: 'width 0.3s ease-out' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};


const VoteReveal: React.FC<{ season: SurvivorSeason, characterMap: Map<string, Character> }> = ({ season, characterMap }) => {
    const votesToShow = useMemo(() => (season.votes || []).slice(0, season.voteRevealIndex), [season.votes, season.voteRevealIndex]);
    const voteCounts: Record<CharacterID, number> = {};
    votesToShow.forEach(vote => {
        voteCounts[vote.targetId] = (voteCounts[vote.targetId] || 0) + 1;
    });

    return (
        <div className="w-full">
            <p className="mb-4 text-gray-400">The votes are being read...</p>
            <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(voteCounts).map(([charId, count]) => {
                    const character = characterMap.get(charId);
                    if (!character) return null;
                    return (
                        <div key={charId} className="p-3 bg-white/5 rounded-lg text-center min-w-[80px]">
                            <div className="font-bold text-lg" style={{ color: character.color }}>{character.name}</div>
                            <div className="text-2xl font-black">{count}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const JuryVoteReveal: React.FC<{ season: SurvivorSeason, characterMap: Map<string, Character> }> = ({ season, characterMap }) => {
    const votesToShow = useMemo(() => (season.juryVotes || []).slice(0, season.juryVoteRevealIndex), [season.juryVotes, season.juryVoteRevealIndex]);
    const voteCounts: Record<CharacterID, number> = {};
    season.finalists.forEach(id => { voteCounts[id] = 0; });
    votesToShow.forEach(vote => {
        if (voteCounts.hasOwnProperty(vote.targetId)) {
            voteCounts[vote.targetId]++;
        }
    });

    return (
        <div className="w-full flex-1 flex flex-col items-center justify-center">
            <h2 className="text-3xl font-bold mb-4">Final Tribal Council</h2>
            <p className="mb-4 text-gray-400">The jury is voting for a winner...</p>
            <div className="flex flex-wrap justify-center gap-4">
                {season.finalists.map(finalistId => {
                    const character = characterMap.get(finalistId);
                    if (!character) return null;
                    return (
                        <div key={finalistId} className="p-3 bg-white/5 rounded-lg text-center min-w-[120px]">
                            <div className="font-bold text-lg" style={{ color: character.color }}>{character.name}</div>
                            <div className="text-4xl font-black">{voteCounts[finalistId]}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const GameLogEntryDisplay: React.FC<{ season: SurvivorSeason, entry: LogEntry, characterMap: Map<string, Character>, onMaterialize: (id: string) => void, isLoading: boolean }> = ({ season, entry, characterMap, onMaterialize, isLoading }) => {
    const icons: Record<LogKind, string> = { round_start: '🏁', trial_result: '🏆', camp_window: '🏕️', alliance_hint: '🤝', tribunal_summary: '⚖️', vote_reveal: '🗳️', elimination: '❌', spotlight: '💡', finale: '🎉', confession_cam: '💬', audience_influence: '🎭', secret_advantage_hidden: '🤫', secret_advantage_found: '🃏', secret_advantage_played: '💥', jury_speech: '🎤', jury_vote_reveal: '🧑‍⚖️', rivalry_formed: '🔥' };
    const character = characterMap.get(entry.participants[0]);
    const color = character?.color || '#9ca3af';

    const isExpandable = ['camp_window', 'alliance_hint', 'elimination', 'spotlight', 'confession_cam', 'tribunal_summary'].includes(entry.kind) && !entry.materialized;
    const mainParticipantName = characterMap.get(entry.participants[0])?.name || entry.participants[0];
    
    const tokensUsed = season.tokensUsedThisRound || 0;
    const roundCap = season.settings.tokenPolicy.roundCap;
    const estTokens = entry.estTokens || 0;
    const budgetExceeded = tokensUsed + estTokens > roundCap;

    const summaryColor = 
        entry.kind === 'elimination' ? '#ef4444' :
        entry.kind === 'trial_result' ? '#facc15' :
        entry.kind === 'audience_influence' ? '#a855f7' :
        entry.kind === 'rivalry_formed' ? '#f87171' :
        'inherit';

    return (
        <div id={`log-entry-${entry.id}`} className="p-2 bg-black/20 rounded-md text-sm">
            <div className="flex items-start gap-2" title={entry.reasoning}>
                <div className="text-lg mt-0.5" title={entry.kind}>{icons[entry.kind]}</div>
                <p className="flex-1" style={{ color: summaryColor }}>
                    {entry.kind !== 'audience_influence' && entry.kind !== 'secret_advantage_hidden' && entry.kind !== 'rivalry_formed' && <span className="font-bold" style={{ color: entry.kind === 'vote_reveal' || entry.kind === 'jury_vote_reveal' ? characterMap.get(entry.participants[0])?.color : color }}>{mainParticipantName}</span>}{' '}{entry.summary}
                </p>
            </div>
            {(isExpandable || entry.materializedContent) && (
                <div className="mt-2 pl-8 text-xs">
                    {entry.materialized ? (
                        <div className="p-2 bg-black/30 rounded border border-white/10 italic text-gray-300 whitespace-pre-wrap">{entry.materializedContent}</div>
                    ) : (
                        <button onClick={() => onMaterialize(entry.id)} disabled={isLoading || budgetExceeded} className="text-purple-400 hover:text-purple-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1" title={budgetExceeded ? `Round token budget would be exceeded (${tokensUsed} + ${estTokens} > ${roundCap})` : ''}>
                            {isLoading ? <><Spinner /> Generating...</> : `[Expand Details (${estTokens || 0} tokens)]`}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

const GameLog: React.FC<{ season: SurvivorSeason, log: LogEntry[], characterMap: Map<string, Character>, onMaterialize: (id: string) => void, loadingEntryId: string | null, containerRef: React.RefObject<HTMLDivElement> }> = ({ season, log, characterMap, onMaterialize, loadingEntryId, containerRef }) => {
    return (
        <div ref={containerRef} className="flex-1 overflow-y-auto space-y-2 pr-2 themed-scrollbar">
            {[...log].reverse().map(entry => (
                <GameLogEntryDisplay key={entry.id} season={season} entry={entry} characterMap={characterMap} onMaterialize={onMaterialize} isLoading={loadingEntryId === entry.id} />
            ))}
        </div>
    );
};

const SurvivorSidebar: React.FC<{ season: SurvivorSeason, characterMap: Map<string, Character>, selectedCharId: CharacterID | null, onSelectChar: (id: CharacterID | null) => void, onGenerateNote: (id: CharacterID) => void, loadingNoteCharId: CharacterID | null }> = ({ season, characterMap, selectedCharId, onSelectChar, onGenerateNote, loadingNoteCharId }) => {
    const juryMembers = season.jury || [];
    return (
        <>
             {selectedCharId ? (
                <CharacterCard 
                    dossier={season.dossiers[selectedCharId]} 
                    character={characterMap.get(selectedCharId)!}
                    season={season}
                    characterMap={characterMap}
                    onClose={() => onSelectChar(null)}
                    onGenerateNote={onGenerateNote}
                    isLoadingNote={loadingNoteCharId === selectedCharId}
                />
            ) : (
                <div className="space-y-2">
                    {season.cast.map(charId => {
                        const character = characterMap.get(charId);
                        if (!character) return null;
                        const dossier = season.dossiers[charId];
                        const isEliminated = !!dossier.eliminatedRound;
                        const hasImmunity = !!dossier.rounds[season.round]?.state.immunity;
                        const hasAdvantage = dossier.advantages && dossier.advantages.length > 0;
                        return (
                            <button key={charId} onClick={() => onSelectChar(charId)} className={`p-2 w-full bg-white/5 rounded flex items-center gap-3 transition-colors hover:bg-white/10 ${isEliminated ? 'opacity-40' : ''}`}>
                                <div className="text-2xl w-8 h-8 rounded-full flex items-center justify-center overflow-hidden">
                                    {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
                                </div>
                                <div className={`font-semibold text-sm ${isEliminated ? 'line-through' : ''}`} style={{color: character.color}}>{character.name}</div>
                                {hasAdvantage && !isEliminated && <span className="text-sm" title="Has an advantage">🤫</span>}
                                {hasImmunity && <span className="ml-auto text-yellow-400 text-xl" title="Immunity">🛡️</span>}
                            </button>
                        )
                    })}
                </div>
            )}
            {juryMembers.length > 0 && !selectedCharId && (
                <div className="mt-4 pt-4 border-t border-purple-500/20">
                    <h4 className="font-bold text-gray-400 mb-2">Jury Members</h4>
                    <div className="space-y-1">
                        {juryMembers.map(charId => {
                            const character = characterMap.get(charId);
                            if (!character) return null;
                            return (
                                <div key={charId} className="p-1 w-full bg-black/20 rounded flex items-center gap-2 text-xs">
                                    <div className="text-lg w-6 h-6 rounded-full flex items-center justify-center overflow-hidden">
                                         {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
                                    </div>
                                    <div className="font-semibold" style={{color: character.color}}>{character.name}</div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </>
    );
};

const CharacterCard: React.FC<{dossier: SurvivorDossier, character: Character, season: SurvivorSeason, characterMap: Map<string, Character>, onClose: () => void, onGenerateNote: (id: CharacterID) => void, isLoadingNote: boolean}> = ({dossier, character, season, characterMap, onClose, onGenerateNote, isLoadingNote}) => {
    const note = dossier.rounds[season.round]?.materials.schemingNote;
    const allies = useMemo(() => {
        const alliance = season.alliances.find(a => a.members.includes(dossier.charId));
        if (!alliance) return 'None';
        return alliance.members
            .filter(mId => mId !== dossier.charId)
            .map(allyId => characterMap.get(allyId)?.name || 'Unknown')
            .join(', ');
    }, [season.alliances, dossier.charId, characterMap]);
    
    const trustScores = dossier.rounds[season.round]?.state.trust || {};
    const activeCharIds = season.cast.filter(id => !season.dossiers[id].eliminatedRound);

    return (
        <div className="bg-black/30 p-3 rounded-lg text-xs animate-[fadeIn_0.3s]">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 mb-3">
                    <div className="text-3xl w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
                        {character.avatarUrl ? <img src={character.avatarUrl} alt={character.name} className="w-full h-full object-contain" /> : character.avatar}
                    </div>
                    <div>
                        <div className="font-bold text-base" style={{color: character.color}}>{character.name}</div>
                        <div className="italic text-gray-400 capitalize">{dossier.static.archetype.replace('_', ' ')}</div>
                    </div>
                </div>
                <button onClick={onClose} className="text-xl text-gray-500 hover:text-white">&times;</button>
            </div>
            <div className="space-y-3">
                <p><strong>Allies:</strong> {allies}</p>
                <p><strong>Rivals:</strong> {dossier.rivalries.map(r => characterMap.get(r)?.name || r).join(', ') || 'None'}</p>
                <div>
                    <h5 className="font-bold text-gray-400">Trust Scores (R{season.round})</h5>
                    <div className="text-gray-400 max-h-24 overflow-y-auto text-xs space-y-1 mt-1 pr-2">
                        {activeCharIds.filter(id => id !== dossier.charId).map(charId => {
                            const score = trustScores[charId] || 0;
                            const char = characterMap.get(charId);
                            const color = score > 0 ? '#4ade80' : score < 0 ? '#f87171' : '#9ca3af';
                            return <div key={charId} className="flex justify-between"><span>{char?.name}:</span> <span style={{color}}>{score.toFixed(2)}</span></div>
                        })}
                    </div>
                </div>
                <div>
                    <h5 className="font-bold text-gray-400">Scheming Note (R{season.round})</h5>
                    {note?.materialized ? (
                        <p className="p-2 bg-black/30 rounded border border-white/10 italic text-gray-300 mt-1">{note.content}</p>
                    ) : (
                        <button onClick={() => onGenerateNote(dossier.charId)} disabled={isLoadingNote} className="btn-secondary w-full text-xs py-1 mt-1 flex items-center justify-center gap-1">
                             {isLoadingNote ? <><Spinner /> Generating...</> : 'Generate Note'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

const BetTracker: React.FC<{ season: SurvivorSeason, onPlaceBet: (type: BetType, target: CharacterID) => void, characterMap: Map<string, Character> }> = ({ season, onPlaceBet, characterMap }) => {
    const [roundBetTarget, setRoundBetTarget] = useState<CharacterID>('');
    const [finalBetTarget, setFinalBetTarget] = useState<CharacterID>('');
    
    const activeDossiers = useMemo(() => season.cast.map(id => season.dossiers[id]).filter(d => !d.eliminatedRound), [season]);
    const immunityHolderId = useMemo(() => activeDossiers.find(d => d.rounds[season.round]?.state.immunity)?.charId, [activeDossiers, season.round]);

    const canPlaceRoundBet = (season.phase === 'camp' || season.phase === 'tribunal' || season.phase === 'advantage_play');
    const canPlaceFinalBet = activeDossiers.length === 6 && season.phase !== 'finished' && season.phase !== 'finale';
    
    const openingBet = season.userBets.find(b => b.type === 'opening');
    const roundBet = season.userBets.find(b => b.type === 'round' && b.round === season.round);
    const finalBet = season.userBets.find(b => b.type === 'final');

    return (
        <div className="p-3 bg-black/50 rounded-lg text-sm">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-purple-300">Betting</h4>
                <div className="font-bold text-lg text-yellow-400">Points: {season.points || 0}</div>
            </div>

            <div className="space-y-2 text-xs">
                {openingBet && <div><strong>Opening Bet:</strong> {characterMap.get(openingBet.target)?.name || 'N/A'}</div>}
                {finalBet && <div><strong>Final Bet:</strong> {characterMap.get(finalBet.target)?.name || 'N/A'}</div>}
                
                {canPlaceRoundBet && (
                    <div className="flex items-center gap-2 pt-2 border-t border-purple-500/20">
                        <select value={roundBetTarget} onChange={e => setRoundBetTarget(e.target.value)} className="input-filter flex-1">
                            <option value="">Vote out (R{season.round})...</option>
                            {activeDossiers.filter(d => d.charId !== immunityHolderId).map(d => <option key={d.charId} value={d.charId}>{characterMap.get(d.charId)?.name}</option>)}
                        </select>
                        <button onClick={() => onPlaceBet('round', roundBetTarget)} disabled={!roundBetTarget} className="btn-secondary px-3 py-1">Bet</button>
                    </div>
                )}

                 {canPlaceFinalBet && (
                    <div className="flex items-center gap-2 pt-2 border-t border-purple-500/20">
                        <select value={finalBetTarget} onChange={e => setFinalBetTarget(e.target.value)} className="input-filter flex-1">
                            <option value="">Final Winner...</option>
                            {activeDossiers.map(d => <option key={d.charId} value={d.charId}>{characterMap.get(d.charId)?.name}</option>)}
                        </select>
                        <button onClick={() => onPlaceBet('final', finalBetTarget)} disabled={!finalBetTarget} className="btn-secondary px-3 py-1">Bet</button>
                    </div>
                )}
                {roundBet && <div className="text-purple-300"><strong>This Round's Bet:</strong> {characterMap.get(roundBet.target)?.name}</div>}
            </div>
        </div>
    )
};

const AudienceInfluencePanel: React.FC<{ season: SurvivorSeason, onAudienceInfluence: SurvivorScreenProps['onAudienceInfluence'], characterMap: Map<CharacterID, Character> }> = ({ season, onAudienceInfluence, characterMap }) => {
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const uses = season.audienceInfluenceUses;
    const remainingUses = Object.values(uses).filter(used => !used).length;

    const activeDossiers = useMemo(() => season.cast.map(id => season.dossiers[id]).filter(d => !d.eliminatedRound), [season]);
    const immunityHolderId = useMemo(() => activeDossiers.find(d => d.rounds[season.round]?.state.immunity)?.charId, [activeDossiers, season.round]);

    const handleSavePlayer = (targetId: CharacterID) => {
        onAudienceInfluence('save', targetId);
        setIsSaveModalOpen(false);
    };

    return (
        <div className="p-3 bg-indigo-900/20 border border-indigo-500/30 rounded-lg text-sm">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-indigo-300">Audience Influence</h4>
                <div className="text-xs font-bold text-gray-400">Uses remaining: {remainingUses}</div>
            </div>
            <div className="flex justify-around gap-2 text-xs">
                <button className="btn-influence" disabled={season.phase !== 'tribunal' || uses.save} onClick={() => setIsSaveModalOpen(true)}>🛡️ Save Player</button>
                <button className="btn-influence" disabled={season.phase !== 'tribunal' || uses.tie} onClick={() => onAudienceInfluence('tie')}>🎲 Force Tie</button>
                <button className="btn-influence" disabled={season.phase !== 'camp' || uses.reveal} onClick={() => onAudienceInfluence('reveal')}>🤫 Reveal Secret</button>
            </div>
            {isSaveModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setIsSaveModalOpen(false)}>
                    <div className="bg-[#1a1a2e] border-2 border-indigo-500/50 rounded-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold text-indigo-300 mb-4">Save a Player</h3>
                        <p className="text-xs text-gray-400 mb-4">Grant immunity to one player for this round's vote.</p>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {activeDossiers.filter(d => d.charId !== immunityHolderId).map(d => (
                                <button key={d.charId} onClick={() => handleSavePlayer(d.charId)} className="btn-secondary w-full text-left">
                                    {characterMap.get(d.charId)?.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <style>{`
            .btn-influence { flex: 1; padding: 0.5rem; border: 1px solid rgba(129, 140, 248, 0.4); background: rgba(129, 140, 248, 0.1); color: #a5b4fc; border-radius: 0.375rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
            .btn-influence:hover:not(:disabled) { background: rgba(129, 140, 248, 0.2); border-color: #818cf8; }
            .btn-influence:disabled { opacity: 0.4; cursor: not-allowed; }
            `}</style>
        </div>
    );
};


const SurvivorSettingsModal: React.FC<{ isOpen: boolean, onClose: () => void, settings: SurvivorSettings, onUpdateSettings: (updates: Partial<SurvivorSettings> | { toggles: Partial<SurvivorSettings['toggles']> }) => void }> = ({ isOpen, onClose, settings, onUpdateSettings }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-[#1a1a2e] border-2 border-purple-500/50 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold text-purple-300 mb-6">Survivor Settings</h2>
                <div className="space-y-6 text-sm">
                    <div>
                        <label className="font-bold text-gray-400 block mb-2">Fate Nudge ({settings.fateNudge})</label>
                        <input type="range" min="-1" max="1" step="0.1" value={settings.fateNudge} onChange={e => onUpdateSettings({ fateNudge: parseFloat(e.target.value) })} className="w-full" />
                        <p className="text-xs text-gray-500">Tilt outcomes between pure traits vs. randomness.</p>
                    </div>
                     <div>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={settings.quietHours} onChange={e => onUpdateSettings({ quietHours: e.target.checked })} className="form-checkbox" />
                            <span className="font-bold text-gray-400">Quiet Hours</span>
                        </label>
                        <p className="text-xs text-gray-500">Suppress optional "Camp Window" events to speed up seasons.</p>
                    </div>
                     <div className="border-t border-purple-500/20 pt-4">
                        <h3 className="font-bold text-gray-400 mb-2">Optional Features</h3>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={settings.toggles.audienceInfluence} onChange={e => onUpdateSettings({ toggles: { ...settings.toggles, audienceInfluence: e.target.checked }})} className="form-checkbox" />
                                Audience Influence
                            </label>
                             <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={settings.toggles.confessionCam} onChange={e => onUpdateSettings({ toggles: { ...settings.toggles, confessionCam: e.target.checked }})} className="form-checkbox" />
                                Confession Cam
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={settings.toggles.secretAdvantages} onChange={e => onUpdateSettings({ toggles: { ...settings.toggles, secretAdvantages: e.target.checked }})} className="form-checkbox" />
                                Secret Advantages
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={settings.toggles.jury} onChange={e => onUpdateSettings({ toggles: { ...settings.toggles, jury: e.target.checked }})} className="form-checkbox" />
                                Jury Decides Winner
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={settings.toggles.postSeasonStats} onChange={e => onUpdateSettings({ toggles: { ...settings.toggles, postSeasonStats: e.target.checked }})} className="form-checkbox" />
                                Post-Season Stats
                            </label>
                        </div>
                    </div>
                </div>
                <div className="flex justify-end mt-8">
                    <button className="btn-primary px-4 py-2" onClick={onClose}>Close</button>
                </div>
                 <style>{`
                    .form-checkbox { appearance: none; width: 1.25rem; height: 1.25rem; border: 2px solid #a855f780; border-radius: 0.25rem; display: inline-block; position: relative; cursor: pointer; }
                    .form-checkbox:checked { background-color: #a855f7; border-color: #a855f7; }
                    .form-checkbox:checked::after { content: '✔'; color: white; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 0.8rem; }
                    .form-checkbox:disabled { opacity: 0.5; cursor: not-allowed; }
                `}</style>
            </div>
        </div>
    );
};

const PostSeasonStatsDashboard: React.FC<{ season: SurvivorSeason, characterMap: Map<CharacterID, Character> }> = ({ season, characterMap }) => {
    const stats = season.seasonStats;
    if (!stats) return <div className="text-center p-8 text-gray-500 flex-1 overflow-y-auto">Stats are not available for this season.</div>;

    const { mostStrategicPlayer, biggestRivalry, votingHistory } = stats;
    
    const strategicPlayerChar = characterMap.get(mostStrategicPlayer.charId);
    const rival1Char = characterMap.get(biggestRivalry.charId1);
    const rival2Char = characterMap.get(biggestRivalry.charId2);
    
    return (
        <div className="flex-1 overflow-y-auto p-2 space-y-6 animate-[fadeIn_0.5s]">
            <h3 className="text-2xl font-bold text-center text-purple-300">Post-Season Analytics</h3>
            <div className="grid grid-cols-1 gap-4">
                {strategicPlayerChar && (
                    <div className="p-4 bg-black/30 rounded-lg text-center">
                        <div className="text-lg font-bold text-yellow-400">🏆 Most Strategic Player</div>
                        <div className="text-3xl mt-2" style={{ filter: `drop-shadow(0 0 10px ${strategicPlayerChar.color})` }}>{strategicPlayerChar.avatarUrl ? <img src={strategicPlayerChar.avatarUrl} alt={strategicPlayerChar.name} className="w-16 h-16 mx-auto rounded-full object-contain" /> : strategicPlayerChar.avatar}</div>
                        <div className="text-xl font-bold mt-2" style={{color: strategicPlayerChar.color}}>{strategicPlayerChar.name}</div>
                        <div className="text-sm text-gray-400">{mostStrategicPlayer.correctVotes} Correct Votes</div>
                    </div>
                )}
                {rival1Char && rival2Char && (
                    <div className="p-4 bg-black/30 rounded-lg text-center">
                        <div className="text-lg font-bold text-red-400">💥 Biggest Rivalry</div>
                        <div className="flex justify-center items-center gap-4 mt-2">
                             <div className="text-3xl" style={{ filter: `drop-shadow(0 0 10px ${rival1Char.color})` }}>{rival1Char.avatarUrl ? <img src={rival1Char.avatarUrl} alt={rival1Char.name} className="w-12 h-12 rounded-full object-contain"/> : rival1Char.avatar}</div>
                             <span className="text-2xl font-bold">vs</span>
                             <div className="text-3xl" style={{ filter: `drop-shadow(0 0 10px ${rival2Char.color})` }}>{rival2Char.avatarUrl ? <img src={rival2Char.avatarUrl} alt={rival2Char.name} className="w-12 h-12 rounded-full object-contain" /> : rival2Char.avatar}</div>
                        </div>
                        <div className="text-base font-bold mt-2"><span style={{color: rival1Char.color}}>{rival1Char.name}</span> & <span style={{color: rival2Char.color}}>{rival2Char.name}</span></div>
                        <div className="text-sm text-gray-400">{biggestRivalry.mutualVotes} Total Votes Against Each Other</div>
                    </div>
                )}
            </div>

            <div>
                <h4 className="text-xl font-bold text-center text-purple-300 mb-4">Voting History Matrix</h4>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-center border-collapse">
                        <thead>
                            <tr>
                                <th className="p-1 border border-purple-500/20 bg-black/50 sticky left-0 z-10">Voter↓ | Target→</th>
                                {season.cast.map(charId => {
                                    const char = characterMap.get(charId);
                                    return (<th key={charId} className="p-1 border border-purple-500/20"><div className="w-8 h-8 mx-auto text-xl flex items-center justify-center" title={char?.name}>{char?.avatarUrl ? <img src={char.avatarUrl} alt={char.name} className="w-full h-full object-contain rounded-full" /> : char?.avatar}</div></th>);
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {season.cast.map(voterId => {
                                const voter = characterMap.get(voterId);
                                return (
                                <tr key={voterId}>
                                    <th className="p-1 border border-purple-500/20 bg-black/50 sticky left-0 z-10"><div className="w-8 h-8 mx-auto text-xl flex items-center justify-center" title={voter?.name}>{voter?.avatarUrl ? <img src={voter.avatarUrl} alt={voter.name} className="w-full h-full object-contain rounded-full" /> : voter?.avatar}</div></th>
                                    {season.cast.map(targetId => {
                                        const votes = votingHistory[voterId]?.[targetId] || 0;
                                        return <td key={targetId} className={`p-1 border border-purple-500/20 font-bold text-base ${voterId === targetId ? 'bg-gray-800/50' : ''}`} style={{color: votes > 0 ? '#f87171' : '#6b7280'}}>{voterId === targetId ? 'X' : votes > 0 ? votes : '-'}</td>
                                    })}
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


// Default export is null because this file is being repurposed.
// The main export is handled by `SurvivorHub`.
const CustomCharacterModal: React.FC = () => {
    return null;
};
export default CustomCharacterModal;

// This modal wasn't being exported, so App.tsx couldn't use it.
export const GenesisModal: React.FC<{
    allCharacters: Character[],
    apiKey: string,
    onSave: (char: Character) => void
}> = ({ allCharacters, apiKey, onSave }) => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const open = () => setIsOpen(true);
        document.addEventListener('OPEN_GENESIS_MODAL', open);
        return () => document.removeEventListener('OPEN_GENESIS_MODAL', open);
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 animate-[fadeIn_0.2s]" onClick={() => setIsOpen(false)}>
            <div className="bg-[#1a1a2e] border-2 border-purple-500/50 rounded-2xl p-8 max-w-2xl w-full shadow-2xl shadow-purple-900/50 animate-[modalSlide_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-purple-300 mb-4">✨ Genesis Engine</h2>
                <p className="text-gray-400 mb-6">Create a new character by combining the DNA of two existing characters.</p>
                {/* Genesis Engine UI would go here */}
                 <div className="text-center text-gray-500 py-12">
                    <div className="text-5xl mb-4">🧬</div>
                    <p>Genesis Engine is under construction.</p>
                </div>
                <div className="flex justify-end mt-6">
                    <button className="btn-secondary" onClick={() => setIsOpen(false)}>Close</button>
                </div>
            </div>
        </div>
    )
}