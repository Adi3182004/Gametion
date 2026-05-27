from __future__ import annotations

import hashlib
import random
import re
from typing import Any

from ..models import GameStory, GameLevel, GameCheckpoint, GameChoice, GameObject


def _profile(
    display: str,
    mood: str,
    bg: str,
    titles: list[str],
    openings: list[str],
    pressures: list[str],
    mirrors: list[str],
    finals: list[str],
    symbols: list[str],
    npcs: list[str],
    clues: list[str],
    focus: list[str],
    aliases: list[str],
    metaphors: list[str] = None,
    npc_dialogues: list[str] = None,
) -> dict[str, Any]:
    return {
        "display": display,
        "mood": mood,
        "bg": bg,
        "titles": titles,
        "openings": openings,
        "pressures": pressures,
        "mirrors": mirrors,
        "finals": finals,
        "symbols": symbols,
        "npcs": npcs,
        "clues": clues,
        "focus": focus,
        "aliases": aliases,
        "metaphors": metaphors or [],
        "npc_dialogues": npc_dialogues or [],
    }


def _overlay(
    display: str,
    lines: list[str],
    aliases: list[str],
    tags: list[str],
) -> dict[str, Any]:
    return {
        "display": display,
        "lines": lines,
        "aliases": aliases,
        "tags": tags,
    }


THEMES = {
    "mystery thriller": {
        "mood": "tense",
        "bg": "void_blue",
        "start": "A neon-lit rain slicks the pavement. A contact waits in the shadows of a heavy iron gate.",
        "mid": "The trail leads to a bridge of stretched shadows. Your own footsteps echo back with a delay.",
        "end": "A terminal glowing with green text waits at the end. The final record is ready for decryption.",
    },
    "dreamscape": {
        "mood": "mysterious",
        "bg": "void_purple",
        "start": "You float through a corridor of starlight and fog where gravity feels optional.",
        "mid": "A river of liquid silver flows backwards. A guide made of starlight offers a shimmering lantern.",
        "end": "A massive door of pure crystal waits. Beyond it, the waking world hums softly.",
    },
    "noir": {
        "mood": "intense",
        "bg": "void_deep",
        "start": "The city is a concrete jungle of secrets. A figure in a trench coat waits under a broken lamp.",
        "mid": "The alleyway narrows until the walls feel closer. A mirror bridge reflects your deepest doubts.",
        "end": "A single desk lamp illuminates a file with your name on it. The case is almost closed.",
    },
    "fantasy": {
        "mood": "reflective",
        "bg": "void_green",
        "start": "The forest whispers with the voices of a thousand years. An archway of root and bone blocks the path.",
        "mid": "A bridge of floating runestones spans the chasm. Each stone glows as you step on it.",
        "end": "An ancient altar of light waits at the summit. The spirits of the forest watch your final choice.",
    },
    "calm": {
        "mood": "calm",
        "bg": "void_white",
        "start": "A white field extends to the horizon. A simple stone gate stands alone in the silence.",
        "mid": "A stream of clear water flows softly. A guide sits by a garden of white flowers, offering peace.",
        "end": "A door of warm light opens slowly. The air is fresh, carrying the scent of summer rain.",
    },
}


PROFILES = {
    "depression": _profile(
        display="Depression",
        mood="somber",
        bg="void_grey",
        titles=["Abandoned Station", "Empty Echoes", "The Weight of Rain", "Grey Mirror", "Fading Horizon"],
        openings=[
            "Abandoned locations surround you, where color seems to have been quietly drained away.",
            "A heavy, emotional emptiness hangs in the air like a fog that won't lift.",
        ],
        pressures=[
            "It's raining inside the corridor now. Every step feels like wading through deep water.",
            "The hopeless pacing of a clock that has forgotten how to tick echoes through the hall.",
        ],
        mirrors=[
            "The mirror does not show a face, only a loneliness symbolism that feels too heavy to name.",
            "An emotionally exhausted NPC waits here, looking through you as if you're made of glass.",
        ],
        finals=[
            "The ending offers no grand revelation, only a faded lighting that suggests a long rest.",
            "Slow movement atmosphere defines this final gate. There is no rush to leave the grey.",
        ],
        symbols=["a rain-dark window", "a wilted flower", "an empty chair", "a faded photograph", "a slow-ticking clock"],
        npcs=["an exhausted traveler", "a silent caretaker", "a shadow that won't leave", "a quiet observer"],
        clues=["a note about the weight of days", "a box of old, colorless memories", "a key under a layer of dust"],
        focus=["low_energy", "withdrawal", "numbness"],
        aliases=["depression", "depressed", "sad", "hopeless", "empty", "numb", "exhaustion", "low mood"],
        metaphors=["the world is a drained battery", "happiness is a language I forgot how to speak"],
        npc_dialogues=["'It's easier if you don't fight the weight.'", "'The rain doesn't stop, it just changes tone.'"]
    ),
    "anger": _profile(
        display="Anger Issues",
        mood="unstable",
        bg="void_red",
        titles=["Cracked Foundation", "The Spark Room", "Splintered Bridge", "Heated Mirror", "Ashen Exit"],
        openings=[
            "Unstable environments shift beneath your feet, vibrating with a suppressed heat.",
            "Cracked structures loom overhead, looking as though they might collapse at the slightest sound.",
        ],
        pressures=[
            "Fire imagery flickers at the edges of the room. The air is hot and brittle.",
            "Confrontation-based NPCs block the path, their presence demanding a reaction.",
        ],
        mirrors=[
            "The mirror reflects a chaotic pacing, a destruction symbolism that matches the rhythm of your heart.",
            "Impulsive decisions feel like the only way through the narrow, burning hallway.",
        ],
        finals=[
            "The ending is an explosion of light that leaves the world silent and scorched.",
            "The last door is forged from iron and heat, opening only when the pressure breaks.",
        ],
        symbols=["a cracked stone", "a flickering ember", "a broken railing", "a clenched fist", "a red lantern"],
        npcs=["a restless guard", "a sharp-tongued challenger", "a figure with glowing eyes", "a silent warrior"],
        clues=["a torn warning sign", "a dented metal door", "a journal written in jagged red ink"],
        focus=["irritability", "impulse", "conflict"],
        aliases=["anger", "angry", "rage", "hostile", "irritable", "temper", "aggression", "outburst"],
        metaphors=["the mind is a pressure cooker", "patience is a thin wire about to snap"],
        npc_dialogues=["'Everything here is waiting for a reason to break.'", "'Don't look at me like that.'"]
    ),
    "anxiety": _profile(
        display="Anxiety",
        mood="tense",
        bg="void_blue",
        titles=["The Narrowing", "Ticking Clockwork", "The Shaking Floor", "Breath Mirror", "Still Point"],
        openings=[
            "Narrow spaces squeeze the air from your lungs. The walls feel a few inches closer than they should be.",
            "Ticking clocks resonate from every corner, each one at a slightly different speed.",
        ],
        pressures=[
            "Pressure mechanics force you to move before you're ready. There is no time to think.",
            "Whispering sounds follow you, suggesting mistakes you haven't even made yet.",
        ],
        mirrors=[
            "The mirror shows an uncertainty symbolism—a face that shifts every time you blink.",
            "Overthinking-based choices stall the path, turning a simple walk into a labyrinth of 'what-ifs'.",
        ],
        finals=[
            "The ending is a sudden silence that feels more terrifying than the noise.",
            "The final door is small and requires a steady hand to open, even as the room trembles.",
        ],
        symbols=["a vibrating wire", "a ticking clock", "a narrow stair", "a trembling lamp", "a half-open door"],
        npcs=["a watchful clerk", "a whispering figure", "a guide who keeps checking the time", "a nervous witness"],
        clues=["a map with too many detours", "a note about breathing", "a key that feels too warm"],
        focus=["worry", "avoidance", "hypervigilance"],
        aliases=["anxiety", "anxious", "panic", "fear", "worry", "overthinking", "nervous", "dread"],
        metaphors=["the world is a minefield of small mistakes", "my heart is a hummingbird in a cage"],
        npc_dialogues=["'Are you sure you want to go that way?'", "'We're already late, aren't we?'"]
    ),
    "loneliness": _profile(
        display="Loneliness",
        mood="quiet",
        bg="void_dusk",
        titles=["Distant Echo", "The Unshared Path", "Giant Silence", "Echo Mirror", "Last Light"],
        openings=[
            "Giant empty spaces stretch to the horizon. You are the only movement in a vast, still world.",
            "Distant NPCs wave from across unbridgeable gaps, their voices lost to the wind.",
        ],
        pressures=[
            "Echoing environments return your own sighs as if they were someone else's.",
            "Disconnected dialogue options leave you feeling like you're speaking a dead language.",
        ],
        mirrors=[
            "The mirror reflects an abandoned memory symbolism—a child's toy left in a field of snow.",
            "The self in the reflection stands farther away than possible, a ghost in its own life.",
        ],
        finals=[
            "The ending is a single light left on in a house that has been empty for years.",
            "The final door opens into a room with two chairs, but only one is occupied.",
        ],
        symbols=["an empty cup", "an unoccupied bench", "a far-off window", "a single footprint", "a silent bell"],
        npcs=["a distant guide", "a silent companion", "a figure across the water", "a soft-voiced stranger"],
        clues=["a letter addressed to no one", "a chair facing a blank wall", "a map with the names rubbed off"],
        focus=["isolation", "distance", "neglect"],
        aliases=["lonely", "loneliness", "alone", "isolated", "isolation", "abandoned", "ignored"],
        metaphors=["I am a radio station broadcasting to an empty planet", "connection is a bridge made of smoke"],
        npc_dialogues=["'I remember when this place was full of voices.'", "'It's been a long time since I saw anyone else.'"]
    ),
    "social_anxiety": _profile(
        display="Social Anxiety",
        mood="judged",
        bg="void_neutral",
        titles=["The Gallery", "The Masked Hall", "Staring Eyes", "Judging Mirror", "The Private Room"],
        openings=[
            "Crowds are staring from the balconies, their faces obscured by the shadows.",
            "Masked figures stand perfectly still along the walls, watching your every move.",
        ],
        pressures=[
            "A fear of judgment hangs in the air like a physical weight.",
            "Social pressure symbolism—a spotlight that follows you, making every step feel public.",
        ],
        mirrors=[
            "The mirror shows a hesitation dialogue, a version of you that can't decide how to stand.",
            "A thousand silent judges wait in the glass, their expressions unreadable and cold.",
        ],
        finals=[
            "The ending is a door that leads to a room where the eyes finally close.",
            "The last gate requires you to walk through a gauntlet of silent, masked observers.",
        ],
        symbols=["a mask on a hook", "a spotlight cone", "a crowded doorway", "a mirrored wall", "a silhouetted figure"],
        npcs=["a polite host", "a masked guest", "a judging silhouette", "a whispering crowd"],
        clues=["an invitation with no name", "a script with all the lines crossed out", "a badge that feels too heavy"],
        focus=["judgment", "avoidance", "self_consciousness"],
        aliases=["social anxiety", "social", "crowds", "staring", "judged", "embarrassment", "public"],
        metaphors=["being seen is being hunted", "every conversation is a performance I haven't rehearsed"],
        npc_dialogues=["'Everyone is waiting to see what you do next.'", "'Do you always walk like that?'"]
    ),
    "trauma": _profile(
        display="Trauma",
        mood="fractured",
        bg="void_storm",
        titles=["Fragmented Memory", "The Distorted Hall", "Sudden Shift", "Splintered Mirror", "Recovered Truth"],
        openings=[
            "Fragmented memory scenes flicker in and out of existence, showing glimpses of things that shouldn't be here.",
            "Distorted environments warp the perspective, making the floor feel like a ceiling.",
        ],
        pressures=[
            "Sudden world shifts throw you into different times and places without warning.",
            "Emotional instability symbolism—the walls bleed color and then go black and white.",
        ],
        mirrors=[
            "The mirror reflects a suppressed memory symbolism—a locked box that pulses with a dull light.",
            "The reflection is fractured into a hundred pieces, each one showing a different year of your life.",
        ],
        finals=[
            "The ending is a slow reconstruction of a scene that was once too painful to look at.",
            "The final door is covered in chains that only melt when the memory is named.",
        ],
        symbols=["a cracked photo frame", "a broken clock", "a door with no handle", "a splintered glass", "a locked chest"],
        npcs=["a protective guide", "a fragmented witness", "a shadow of the past", "a quiet survivor"],
        clues=["a room number you forgot you knew", "a key hidden in a child's shoe", "a sound that makes you stop"],
        focus=["intrusion", "fragmentation", "protection"],
        aliases=["trauma", "ptsd", "abuse", "hurt", "flashback", "trigger", "memory", "fragmented"],
        metaphors=["the past is a ghost that hasn't realized it's dead", "my mind is a house with rooms I'm afraid to enter"],
        npc_dialogues=["'It's okay if you don't want to look yet.'", "'Some things are better left in the dark, aren't they?'"]
    ),
    "burnout": _profile(
        display="Burnout",
        mood="exhausted",
        bg="void_ash",
        titles=["The Endless Queue", "Flickering Screen", "The Heavy Desk", "Faded Mirror", "The Long Sleep"],
        openings=[
            "The world looks like an overworked machine, sparks flying from frayed wires.",
            "A gray exhaustion permeates every surface, as if the light itself is too tired to shine.",
        ],
        pressures=[
            "Deadlines chase you down the corridor. The floor is covered in unfinished tasks.",
            "The air is thick with the smell of stale coffee and ozone.",
        ],
        mirrors=[
            "The mirror shows a person whose eyes have gone flat and empty, a shell of effort.",
            "A pile of ashes sits where your reflection should be.",
        ],
        finals=[
            "The ending is a switch that finally turns off the humming noise of the world.",
            "The final door leads to a garden where nothing is expected of you.",
        ],
        symbols=["a flickering screen", "a cold cup", "a stacked file", "a broken pen", "a dim badge"],
        npcs=["a tired clerk", "an overworked guide", "a figure with heavy eyelids", "a silent worker"],
        clues=["a calendar with no empty spaces", "a list of impossible demands", "a key resting on a bed of ash"],
        focus=["exhaustion", "overload", "drain"],
        aliases=["burnout", "exhaustion", "fatigue", "overworked", "drained", "overload"],
        metaphors=["I am a candle that has burned through the holder", "effort has become a flavorless meal"],
        npc_dialogues=["'When was the last time you just... sat down?'", "'I've been here so long I forgot why I started.'"]
    ),
    "paranoia": _profile(
        display="Paranoia",
        mood="watchful",
        bg="void_shadow",
        titles=["The One-Way Pane", "Whispering Walls", "The Hidden Eye", "Suspicious Mirror", "The Final Lock"],
        openings=[
            "The environment feels like it's holding its breath, waiting for you to turn your back.",
            "Hidden sensors blink red in the shadows, tracking your pulse and your pace.",
        ],
        pressures=[
            "Walls move when you're not looking. The layout of the room is a lie.",
            "Whispering voices discuss your choices just beyond the next corner.",
        ],
        mirrors=[
            "The mirror shows a version of you looking over your shoulder, eyes wide and frantic.",
            "The reflection doesn't match your movements—it's trying to hide something.",
        ],
        finals=[
            "The ending is a confrontation with a figure that has been following you since the start.",
            "The final door is heavily reinforced, protecting a truth that everyone wants.",
        ],
        symbols=["a one-way window", "a hidden camera", "a locked cabinet", "a shadow", "a microphone"],
        npcs=["a silent watcher", "a careful analyst", "a figure in the distance", "a guide who won't name themselves"],
        clues=["a note with half the words blacked out", "a recorded message that ends in static", "a key that feels like it's being watched"],
        focus=["suspicion", "hypervigilance", "secrecy"],
        aliases=["paranoia", "paranoid", "watched", "watching", "conspiracy", "suspicious", "unsafe"],
        metaphors=["the walls have ears and the floor has eyes", "trust is a luxury I can't afford"],
        npc_dialogues=["'Did you hear that?'", "'They're closer than you think.'"]
    ),
    "grief": _profile(
        display="Grief",
        mood="mournful",
        bg="void_bluegrey",
        titles=["The Hollow Arch", "River of Tears", "The Memorial Room", "Memorial Mirror", "The Gentle Release"],
        openings=[
            "The space is defined by what's missing. The air is cold and carries the scent of lilies.",
            "A quiet, persistent sorrow flows through the hallways like a subterranean river.",
        ],
        pressures=[
            "Objects belonging to someone else block the path—a coat, a pair of glasses, a half-read book.",
            "The weight of loss makes every step feel like a farewell.",
        ],
        mirrors=[
            "The mirror shows a memory of a face you can't quite touch, fading as you approach.",
            "The reflection is a memorial, covered in candles and flowers for a self that is gone.",
        ],
        finals=[
            "The ending is a bridge across the river, leading to a place where the weight lifts.",
            "The final door opens with the sound of a soft, distant bell.",
        ],
        symbols=["a memorial candle", "a river stone", "a folded coat", "a photo corner", "a quiet bell"],
        npcs=["a mourner", "a patient keeper", "a memory with kind eyes", "a guide carrying flowers"],
        clues=["a name spoken in a whisper", "a chair left untouched", "a letter with a dried crease"],
        focus=["loss", "mourning", "attachment"],
        aliases=["grief", "mourning", "loss", "sorrow", "bereavement", "missing", "death"],
        metaphors=["grief is a room with no doors and one window", "memory is a gift that hurts to open"],
        npc_dialogues=["'It's okay to stay here for a while.'", "'The silence is just a different kind of song.'"]
    ),
    "memory_confusion": _profile(
        display="Memory Confusion",
        mood="foggy",
        bg="void_silver",
        titles=["The Lost Name", "Fading Corridor", "The Looping Hall", "Shifting Mirror", "Orientation Gate"],
        openings=[
            "The hallway loops back on itself. You've been here before, or have you?",
            "Names and faces blur on the walls, dissolving into the silver fog.",
        ],
        pressures=[
            "Objects shift their purpose. A key becomes a pen; a door becomes a wall.",
            "A persistent confusion makes the simple task of walking feel like a puzzle.",
        ],
        mirrors=[
            "The mirror shows a version of you from twenty years ago, then ten, then now.",
            "The reflection is a stranger who seems to know you better than you know yourself.",
        ],
        finals=[
            "The ending is a single, clear thought that acts as an anchor in the storm.",
            "The final door is labeled with your own name, written in your own hand.",
        ],
        symbols=["a mislabeled drawer", "a looping sign", "a ticking compass", "a faded card", "a blurred photo"],
        npcs=["a patient helper", "a memory keeper", "a confused witness", "a guide with gentle repetition"],
        clues=["a note with a missing date", "a room number that changes", "a key with a name tag"],
        focus=["recall", "orientation", "confusion"],
        aliases=["memory", "forget", "forgetting", "confusion", "dementia", "recall", "orientation", "lost"],
        metaphors=["my mind is a book with the pages glued together", "yesterday is a country I can no longer find on a map"],
        npc_dialogues=["'Do you remember why we're here?'", "'Don't worry, the path will find you eventually.'"]
    ),
    "numbness": _profile(
        display="Numbness",
        mood="flat",
        bg="void_fog",
        titles=["The Glass Pane", "Muted Echoes", "The Blank Horizon", "Distant Mirror", "The Waking Touch"],
        openings=[
            "The world is seen through thick, frosted glass. Everything is muffled and far away.",
            "A flat, emotionless landscape stretches out, neither inviting nor hostile.",
        ],
        pressures=[
            "Nothing hurts, but nothing feels good either. The air has no temperature.",
            "The path moves forward but you feel stationary, suspended in a gray void.",
        ],
        mirrors=[
            "The mirror reflects a mannequin where a person should be.",
            "The reflection is a statue, perfectly still and perfectly cold.",
        ],
        finals=[
            "The ending is a tiny spark of color in a world of gray.",
            "The final door opens with a sound like ice cracking in the spring.",
        ],
        symbols=["a frosted pane", "a deadened bell", "a pale wall", "a blurred photo", "a white mask"],
        npcs=["a detached guide", "a distant observer", "a quiet shape", "a person with unreadable eyes"],
        clues=["a note written in invisible ink", "a lamp that gives no heat", "a memory with no color"],
        focus=["detachment", "flattening", "dissociation"],
        aliases=["numb", "numbness", "detached", "flat", "empty", "blank", "dissociated"],
        metaphors=["I am a ghost in a body that still works", "feeling is a luxury I can't afford to pay for"],
        npc_dialogues=["'It's quiet here, isn't it?'", "'Do you feel that? No? Me neither.'"]
    ),
    "dependency": _profile(
        display="Dependency",
        mood="attached",
        bg="void_teal",
        titles=["The Tethered Hall", "Clinging Shadows", "The Borrowed Key", "Attached Mirror", "Independent Gate"],
        openings=[
            "The room feels too large to cross alone. You look for a hand to hold.",
            "A guide stands very close, their presence both a comfort and a cage.",
        ],
        pressures=[
            "The path narrows when you try to walk away from the walls.",
            "A fear of abandonment pulses from the doors, which only open if you're not alone.",
        ],
        mirrors=[
            "The mirror shows you connected to a hundred silver threads, leading out of the room.",
            "The reflection is of someone else, and you are only a shadow behind them.",
        ],
        finals=[
            "The ending is a scissors made of light, ready to cut the first thread.",
            "The final door opens only when you take the last step without looking back.",
        ],
        symbols=["a braided cord", "a borrowed key", "a linked bracelet", "a tether", "a handprint"],
        npcs=["a close companion", "a protective guide", "a figure in the doorway", "a patient supporter"],
        clues=["a note asking you to stay", "a path with two sets of footprints", "a key on a short chain"],
        focus=["attachment", "dependency", "abandonment"],
        aliases=["dependency", "dependent", "attachment", "cling", "clinging", "abandonment", "needy"],
        metaphors=["I am a kite with no wind and a very short string", "safety is a prison with open doors"],
        npc_dialogues=["'I'll stay right here if you want.'", "'Don't go too far.'"]
    ),
    "baseline": _profile(
        display="Baseline",
        mood="calm",
        bg="void_white",
        titles=["Open Gate", "Quiet Path", "Listening Bridge", "Clear Mirror", "Return Door"],
        openings=[
            "A calm corridor waits with room to breathe.",
            "The path feels neutral, inviting attention without pressure.",
        ],
        pressures=[
            "The route asks only for steady attention.",
            "Nothing demands speed here, only honest observation.",
        ],
        mirrors=[
            "The reflection is honest, neither accusing nor hiding.",
            "The mirror shows a plain version of the self and waits.",
        ],
        finals=[
            "The ending offers no drama, only a clean space to understand what happened.",
            "The final door opens without demand; awareness remains.",
        ],
        symbols=[
            "a clean bench",
            "a lantern",
            "a soft stream",
            "a plain key",
            "a chalk line",
        ],
        npcs=[
            "a patient guide",
            "a quiet archivist",
            "a resting traveler",
            "a gentle observer",
        ],
        clues=[
            "a note about pacing",
            "a reminder to notice the body",
            "a small map",
            "a warm light near the edge of the room",
        ],
        focus=["stability", "observation", "baseline"],
        aliases=["baseline", "neutral", "standard", "general"],
    ),
}


OVERLAYS = {
    "panic": _overlay(
        display="Panic",
        lines=[
            "Breath shortens. The room reacts before the mind can finish naming it.",
            "Every sound becomes an abrupt edge, and the body asks to leave immediately.",
        ],
        aliases=["panic", "panic attack", "breathless", "breathlessness"],
        tags=["panic", "acute_fear"],
    ),
    "overthinking": _overlay(
        display="Overthinking",
        lines=[
            "The same question loops back again and again until the corridor feels recursive.",
            "Possibilities multiply faster than the body can test them.",
        ],
        aliases=["overthinking", "rumination", "ruminating", "analysis paralysis"],
        tags=["rumination", "looping"],
    ),
    "avoidance": _overlay(
        display="Avoidance",
        lines=[
            "The side door looks easier than the main path, even if it leads nowhere useful.",
            "Detours begin to feel safer than answers.",
        ],
        aliases=["avoidance", "avoid", "withdrawing", "withdraw", "escape"],
        tags=["avoidance", "withdrawal"],
    ),
    "hesitation": _overlay(
        display="Hesitation",
        lines=[
            "The next step arrives late, as if the body needs extra permission to move.",
            "The pause becomes its own character in the room.",
        ],
        aliases=["hesitation", "hesitant", "stalling", "delay", "delayed"],
        tags=["hesitation", "delay"],
    ),
    "guilt": _overlay(
        display="Guilt",
        lines=[
            "A quiet accusation hangs in the air, not loud enough to attack, but heavy enough to carry.",
            "The room remembers a mistake and asks what repair looks like now.",
        ],
        aliases=["guilt", "regret", "regretful", "blame", "shame", "fault"],
        tags=["guilt", "self_blame"],
    ),
    "hypervigilance": _overlay(
        display="Hypervigilance",
        lines=[
            "The eyes keep scanning, even when the room is still.",
            "Nothing is allowed to surprise the body twice.",
        ],
        aliases=["hypervigilance", "hypervigilant", "watchful", "scanning", "alert"],
        tags=["hypervigilance", "startle"],
    ),
    "identity_confusion": _overlay(
        display="Identity Confusion",
        lines=[
            "The reflection does not stay in one version of the self for long.",
            "A borrowed name lingers in the room, uncertain whether it belongs here.",
        ],
        aliases=["identity", "who am i", "self doubt", "identity confusion", "identity crisis", "split self"],
        tags=["identity_confusion", "fragmentation"],
    ),
    "stress_overload": _overlay(
        display="Stress Overload",
        lines=[
            "The room becomes crowded with demands until even the air feels scheduled.",
            "Pressure stacks on pressure, and the path begins to feel too narrow for thought.",
        ],
        aliases=["stress", "overload", "overwhelmed", "overwhelming", "pressure"],
        tags=["stress", "overload"],
    ),
}


def _normalize_text(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[^a-z0-9\s]+", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def _generate_seed(
    issue_text: str,
    signs: list[str],
    patient_mode: str,
    tone: str,
    prompt: str,
    patient_id: str,
) -> int:
    input_str = f"{issue_text}{''.join(sorted(signs))}{patient_mode}{tone}{prompt}{patient_id}"
    return int(hashlib.sha256(input_str.encode()).hexdigest(), 16) % (10**8)


def _pick(rng: random.Random, values: list[str]) -> str:
    if not values:
        return ""
    return values[rng.randrange(len(values))]


def _choice(choice_id: str, text: str, score: Any = None, tags: list[str] = None) -> GameChoice:
    return GameChoice(id=choice_id, text=text, score=score or {"stability": 1}, tags=tags or [])


def _stage(
    sid: str,
    title: str,
    narrative: str,
    clue: str,
    gate_x: int,
    options: list[dict[str, Any]],
    mood: str,
    bg: str,
    focus_tags: list[str],
) -> GameLevel:
    return GameLevel(
        id=sid,
        title=title,
        background=bg,
        mood=mood,
        checkpoint=GameCheckpoint(
            stage_id=sid,
            title=title,
            narrative=narrative,
            prompt="What is your path?",
            clue=clue,
            gate_x=gate_x,
            free_text_hint="Type response...",
            options=[
                _choice(o["id"], o["text"], o.get("score"), o.get("tags"))
                for o in options
            ],
        ),
        platforms=[
            {"x": 0, "y": 500, "w": 28000, "h": 40},
            {"x": gate_x - 100, "y": 400, "w": 200, "h": 20},
        ],
        obstacles=[],
        objects=[
            GameObject(
                id=f"{sid}_object",
                type="interactible",
                x=gate_x - 120,
                y=366,
                label=title,
                description=clue,
                interact_text=f"Inspect {title.lower()}",
                effect_tags=focus_tags,
            )
        ],
    )


def _alias_hit(text: str, alias: str) -> bool:
    pattern = rf"\b{re.escape(alias)}\b"
    return re.search(pattern, text) is not None


def _score_library(text: str, library: dict[str, dict[str, Any]]) -> dict[str, int]:
    scores: dict[str, int] = {}
    for key, entry in library.items():
        score = 0
        for alias in entry["aliases"]:
            if _alias_hit(text, alias):
                score += 2 if " " in alias else 1
        scores[key] = score
    return scores


def _sorted_positive_keys(scores: dict[str, int]) -> list[str]:
    ordered = sorted(scores.items(), key=lambda item: (-item[1], item[0]))
    return [key for key, value in ordered if value > 0]


def _prompt_echo(prompt: str) -> str:
    p = _normalize_text(prompt)
    if not p:
        return ""
    if any(word in p for word in ["subtle", "quiet", "gentle"]):
        return "The small details matter more than the loud ones."
    if any(word in p for word in ["intense", "urgent", "thriller", "high tension"]):
        return "Every corridor feels deliberately charged."
    if any(word in p for word in ["healing", "restore", "support", "calm"]):
        return "The path keeps one small opening toward recovery."
    if any(word in p for word in ["dream", "surreal", "dreamscape"]):
        return "Reality bends at the edges and leaves space for symbolism."
    return ""


def _build_narrative(
    stage_type: str,
    theme: dict[str, str],
    primary: dict[str, Any],
    secondary: dict[str, Any] | None,
    overlays: list[str],
    rng: random.Random,
    prompt: str,
) -> str:
    parts: list[str] = []
    prompt_line = _prompt_echo(prompt)
    overlay_lines: list[str] = []
    for key in overlays[:2]:
        overlay_lines.append(_pick(rng, OVERLAYS[key]["lines"]))
    overlay_text = " ".join(overlay_lines).strip()

    if stage_type == "opening":
        parts.append(theme["start"])
        parts.append(_pick(rng, primary["openings"]))
        if secondary:
            parts.append(_pick(rng, secondary["openings"]))
    elif stage_type == "pressure":
        parts.append(theme["mid"])
        parts.append(_pick(rng, primary["pressures"]))
        if secondary:
            parts.append(_pick(rng, secondary["pressures"]))
    elif stage_type == "mirror":
        parts.append("The space turns inward, asking for a deeper look.")
        parts.append(_pick(rng, primary["mirrors"]))
        if secondary:
            parts.append(_pick(rng, secondary["mirrors"]))
    elif stage_type == "memory":
        parts.append("Something buried begins to surface without warning.")
        parts.append(_pick(rng, primary["clues"]))
        if secondary:
            parts.append(_pick(rng, secondary["clues"]))
    else:
        parts.append(theme["end"])
        parts.append(_pick(rng, primary["finals"]))
        if secondary:
            parts.append(_pick(rng, secondary["finals"]))

    # Add emotional metaphor
    if rng.random() > 0.5:
        metaphor = _pick(rng, primary.get("metaphors", []))
        if metaphor:
            parts.append(f"A thought surfaces: {metaphor}.")

    if overlay_text:
        parts.append(overlay_text)
    if prompt_line and stage_type in {"opening", "resolution"}:
        parts.append(prompt_line)

    return " ".join(part.strip() for part in parts if part).strip()


def _build_options(
    stage_type: str,
    primary: dict[str, Any],
    secondary: dict[str, Any] | None,
    overlays: list[str],
    rng: random.Random,
) -> list[dict[str, Any]]:
    symbol = _pick(rng, primary["symbols"])
    npc = _pick(rng, primary["npcs"])
    symbol_2 = _pick(rng, secondary["symbols"]) if secondary else symbol
    npc_2 = _pick(rng, secondary["npcs"]) if secondary else npc
    
    dialogue = _pick(rng, primary.get("npc_dialogues", []))
    if not dialogue:
        dialogue = f"The {npc} watches you in silence."

    overlay_tags: list[str] = []
    for key in overlays[:2]:
        overlay_tags.extend(OVERLAYS[key]["tags"])

    if stage_type == "opening":
        return [
            {
                "id": "c1_1",
                "text": f"Listen to the {npc}: '{dialogue}'",
                "tags": primary["focus"] + ["dialogue"] + overlay_tags,
                "score": {"insight": 2, "stability": 1},
            },
            {
                "id": "c1_2",
                "text": f"Examine the {symbol}",
                "tags": primary["focus"] + ["observation"] + overlay_tags,
                "score": {"insight": 2, "stability": 1},
            },
            {
                "id": "c1_3",
                "text": "Stand still and feel the emotional atmosphere",
                "tags": primary["focus"] + ["patience"] + overlay_tags,
                "score": {"stability": 2},
            },
        ]

    if stage_type == "pressure":
        return [
            {
                "id": "c2_1",
                "text": "Keep moving through the unstable environment",
                "tags": primary["focus"] + ["persistence"] + overlay_tags,
                "score": {"stability": 2},
            },
            {
                "id": "c2_2",
                "text": "Breathe and focus on self-regulation",
                "tags": primary["focus"] + ["self_regulation"] + overlay_tags,
                "score": {"self_regulation": 2},
            },
            {
                "id": "c2_3",
                "text": f"Ask the {npc_2} for a moment of silence",
                "tags": primary["focus"] + ["boundary"] + overlay_tags,
                "score": {"boundary": 2},
            },
        ]

    if stage_type == "mirror":
        return [
            {
                "id": "c3_1",
                "text": "Face the symbolic reflection directly",
                "tags": primary["focus"] + ["insight"] + overlay_tags,
                "score": {"insight": 2, "agency": 1},
            },
            {
                "id": "c3_2",
                "text": f"Question the {npc_2} about this mirror",
                "tags": primary["focus"] + ["dialogue"] + overlay_tags,
                "score": {"support": 1, "insight": 1},
            },
            {
                "id": "c3_3",
                "text": "Step away from the glass and protect your peace",
                "tags": primary["focus"] + ["boundary"] + overlay_tags,
                "score": {"boundary": 2},
            },
        ]

    if stage_type == "memory":
        return [
            {
                "id": "c4_1",
                "text": "Name the suppressed memory aloud",
                "tags": primary["focus"] + ["memory"] + overlay_tags,
                "score": {"memory": 2},
            },
            {
                "id": "c4_2",
                "text": "Hold the emotional metaphor and integrate it",
                "tags": primary["focus"] + ["integration"] + overlay_tags,
                "score": {"integration": 2},
            },
            {
                "id": "c4_3",
                "text": f"Trust the {npc}'s witness of your truth",
                "tags": primary["focus"] + ["support"] + overlay_tags,
                "score": {"support": 2},
            },
        ]

    return [
        {
            "id": "c5_1",
            "text": "Accept the emotional record as it is",
            "tags": primary["focus"] + ["acceptance"] + overlay_tags,
            "score": {"acceptance": 2},
        },
        {
            "id": "c5_2",
            "text": "Reclaim agency over the story being told",
            "tags": primary["focus"] + ["agency"] + overlay_tags,
            "score": {"agency": 2},
        },
        {
            "id": "c5_3",
            "text": "Leave the world with a sense of gentle progress",
            "tags": primary["focus"] + ["healing"] + overlay_tags,
            "score": {"healing": 2},
        },
    ]


def _build_title(primary_key: str, idx: int) -> str:
    titles = PROFILES[primary_key]["titles"]
    return f"The {titles[min(idx, len(titles) - 1)]}"


def _build_summary(
    patient_id: str,
    issue_text: str,
    signs: list[str],
    detected: list[str],
    overlays: list[str],
) -> str:
    signal_bits = [s for s in signs if s]
    condition_bits = detected[:3]
    overlay_bits = [OVERLAYS[key]["display"] for key in overlays[:2]]
    parts = []
    if signal_bits:
        parts.append(f"primary inputs: {', '.join(signal_bits[:8])}")
    if condition_bits:
        parts.append(f"condition focus: {', '.join(condition_bits)}")
    if overlay_bits:
        parts.append(f"overlays: {', '.join(overlay_bits)}")
    if issue_text:
        parts.append(f"case note: {issue_text[:180]}")
    parts.append(f"patient: {patient_id}")
    return f"Automated behavioral mapping for {patient_id}. " + " | ".join(parts)


def _build_disclaimer() -> str:
    return "Clinical decision-support narrative prototype. Not for diagnostic use."


def validate_story_structure(story: Any) -> None:
    if story is None:
        raise ValueError("Story validation failed: story is None.")
    if not getattr(story, "title", ""):
        raise ValueError("Story validation failed: title is missing.")
    if not getattr(story, "summary", ""):
        raise ValueError("Story validation failed: summary is missing.")
    if not getattr(story, "disclaimer", ""):
        raise ValueError("Story validation failed: disclaimer is missing.")
    stages = getattr(story, "stages", None)
    if not isinstance(stages, list) or not stages:
        raise ValueError("Story validation failed: stages must be a non-empty list.")
    if len(stages) < 3 or len(stages) > 5:
        raise ValueError("Story validation failed: stages must be between 3 and 5.")

    stage_ids: set[str] = set()
    for idx, stage in enumerate(stages):
        stage_id = getattr(stage, "id", "")
        if not stage_id:
            raise ValueError(f"Story validation failed: stage[{idx}] has no id.")
        if stage_id in stage_ids:
            raise ValueError(f"Story validation failed: duplicate stage id '{stage_id}'.")
        stage_ids.add(stage_id)

        if not getattr(stage, "title", ""):
            raise ValueError(f"Story validation failed: stage[{stage_id}] has no title.")

        checkpoint = getattr(stage, "checkpoint", None)
        if checkpoint is None:
            raise ValueError(f"Story validation failed: stage[{stage_id}] has no checkpoint.")

        if not getattr(checkpoint, "narrative", ""):
            raise ValueError(f"Story validation failed: stage[{stage_id}] has no narrative.")
        if not getattr(checkpoint, "clue", ""):
            raise ValueError(f"Story validation failed: stage[{stage_id}] has no clue.")

        options = getattr(checkpoint, "options", None)
        if not isinstance(options, list) or not options:
            raise ValueError(f"Story validation failed: stage[{stage_id}] has no options.")

        option_ids: set[str] = set()
        for opt_idx, opt in enumerate(options):
            opt_id = getattr(opt, "id", "")
            if not opt_id:
                raise ValueError(f"Story validation failed: stage[{stage_id}] option[{opt_idx}] has no id.")
            if opt_id in option_ids:
                raise ValueError(f"Story validation failed: stage[{stage_id}] duplicate option id '{opt_id}'.")
            option_ids.add(opt_id)

            if not getattr(opt, "text", ""):
                raise ValueError(f"Story validation failed: stage[{stage_id}] option[{opt_idx}] has no text.")

    return None


def generate_story(
    issue_text: str,
    signs: list[str],
    mode: str,
    tone: str,
    prompt: str,
    patient_id: str = "unknown",
) -> GameStory:
    clean_issue = _normalize_text(issue_text or "")
    clean_prompt = _normalize_text(prompt or "")
    clean_mode = _normalize_text(mode or "")
    clean_tone = _normalize_text(tone or "mystery thriller")
    clean_patient = _normalize_text(patient_id or "unknown")

    signs = [s.strip() for s in (signs or []) if str(s).strip()]
    full_context = " ".join(
        part for part in [clean_issue, " ".join(signs), clean_mode, clean_tone, clean_prompt, clean_patient] if part
    )

    seed = _generate_seed(issue_text, signs, mode, tone, prompt, patient_id)
    rng = random.Random(seed)

    theme = THEMES.get(clean_tone, THEMES["mystery thriller"])

    core_scores = _score_library(full_context, {k: v for k, v in PROFILES.items() if k != "baseline"})
    overlay_scores = _score_library(full_context, OVERLAYS)

    core_keys = _sorted_positive_keys(core_scores)
    overlay_keys = _sorted_positive_keys(overlay_scores)

    if not core_keys:
        core_keys = ["baseline"]

    primary_key = core_keys[0]
    secondary_key = core_keys[1] if len(core_keys) > 1 else None
    tertiary_key = core_keys[2] if len(core_keys) > 2 else None

    complexity = len(core_keys) + len(overlay_keys)
    heavy_keys = {"depression", "trauma", "paranoia", "burnout", "memory_confusion", "grief"}
    stage_count = 3
    if complexity >= 2:
        stage_count = 4
    if complexity >= 4 or primary_key in heavy_keys:
        stage_count = 5

    stages_order = ["opening", "pressure", "mirror", "memory", "resolution"][:stage_count]

    primary = PROFILES[primary_key]
    secondary = PROFILES[secondary_key] if secondary_key else None
    tertiary = PROFILES[tertiary_key] if tertiary_key else None

    titles = {
        "opening": _build_title(primary_key, 0),
        "pressure": _build_title(primary_key, 1),
        "mirror": _build_title(primary_key, 2),
        "memory": _build_title(primary_key, 3),
        "resolution": _build_title(primary_key, 4),
    }

    gate_positions = [1800, 4300, 6800, 9300, 11800]

    stage_specs: list[tuple[str, str]] = []
    for stage_type in stages_order:
        stage_specs.append((stage_type, titles[stage_type]))

    if stage_count >= 4 and tertiary is None:
        tertiary = secondary if secondary is not None else primary

    stages: list[GameLevel] = []
    for idx, (stage_type, stage_title) in enumerate(stage_specs):
        if stage_type == "opening":
            stage_primary = primary
            stage_secondary = secondary
        elif stage_type == "pressure":
            stage_primary = primary
            stage_secondary = secondary or tertiary
        elif stage_type == "mirror":
            stage_primary = secondary or primary
            stage_secondary = primary if stage_primary is not primary else tertiary
        elif stage_type == "memory":
            stage_primary = tertiary or secondary or primary
            stage_secondary = secondary or primary
        else:
            stage_primary = primary
            stage_secondary = secondary or tertiary

        narrative = _build_narrative(stage_type, theme, stage_primary, stage_secondary, overlay_keys, rng, prompt)
        clue = _pick(rng, stage_primary["clues"])
        if stage_secondary and stage_secondary is not stage_primary and stage_type in {"mirror", "memory", "resolution"}:
            clue = f"{clue} {_pick(rng, stage_secondary['clues'])}"

        options = _build_options(stage_type, stage_primary, stage_secondary, overlay_keys, rng)

        stage = _stage(
            sid=f"stage_{idx + 1}",
            title=stage_title,
            narrative=narrative,
            clue=clue,
            gate_x=gate_positions[idx],
            options=options,
            mood=stage_primary["mood"] if stage_primary else theme["mood"],
            bg=stage_primary["bg"] if stage_primary else theme["bg"],
            focus_tags=list(dict.fromkeys(stage_primary["focus"] + overlay_keys)),
        )
        stages.append(stage)

    detected_labels = [PROFILES[k]["display"] for k in core_keys if k in PROFILES]
    overlay_labels = [OVERLAYS[k]["display"] for k in overlay_keys if k in OVERLAYS]
    target_signals = list(dict.fromkeys([s for s in signs] + detected_labels + overlay_labels))

    title_parts = [PROFILES[primary_key]["display"]]
    if secondary_key and secondary_key != primary_key:
        title_parts.append(PROFILES[secondary_key]["display"])
    elif stage_count >= 4 and tertiary_key and tertiary_key not in {primary_key, secondary_key}:
        title_parts.append(PROFILES[tertiary_key]["display"])

    story_title = f"Case Study: {' / '.join(title_parts)} — {tone.title() if tone else 'Clinical'}"

    summary = _build_summary(patient_id, issue_text, signs, detected_labels, overlay_keys)
    disclaimer = _build_disclaimer()

    story = GameStory(
        title=story_title,
        summary=summary,
        disclaimer=disclaimer,
        target_signals=target_signals,
        stages=stages,
        doctor_notes=f"Inputs: {issue_text} | Tone: {tone} | Mode: {mode} | Prompt: {prompt} | Patient: {patient_id}",
    )

    validate_story_structure(story)
    return story
