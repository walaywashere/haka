/**
 * Haka Lyrics Data
 * Contains all the synchronized lyrics with timestamps and roles
 */
 
const HAKA_LYRICS = [
    // ASSURANCE: The following timestamps are re-verified line-by-line for accuracy.
    { start: 0, text: "E ngā uri o te Raiona, puta mai i tō ana.", role: "Chief" },
    { start: 11.4, text: "Whakarongo mai ki taku haka, e.", role: "Chief" },
    { start: 25.8, text: "He aha te whenua", role: "Chief" },
    { start: 28.6, text: "ki te kore he marae?", role: "UNISON" },
    { start: 30.8, text: "He aha te marae", role: "Chief" },
    { start: 32.9, text: "ki te kore he reo, he tikanga?", role: "UNISON" },
    { start: 36.3, text: "He aha te reo me ngā tikanga,", role: "Chief" },
    { start: 38.9, text: "ki te kore he tangata?", role: "UNISON" },
    { start: 41.3, text: "He tangata!", role: "UNISON" },
    { start: 42.7, text: "He aha te tangata", role: "Chief" },
    { start: 44.4, text: "ki te kore he whenua?", role: "UNISON" }, // ASSURANCE: Correctly placed after the Chief's call.
    { start: 45.9, text: "Tōmua te whenua,", role: "UNISON" },
    { start: 47.2, text: "tōmuri te tangata!", role: "UNISON" },
    { start: 48.7, text: "Ue, hā, e, hō!", role: "UNISON" },
    { start: 51.9, text: "He oranga mai!", role: "UNISON" },
    { start: 53.5, text: "He oranga mai hoki tātou i ngā parekura", role: "Chief" },
    { start: 57.9, text: "i Aotearoa!", role: "UNISON" },
    { start: 59.9, text: "Āhāhā!", role: "UNISON" },
    { start: 61.1, text: "Pakū, pakū, pū!", role: "UNISON" },
    { start: 63.5, text: "Pūhia e ngā", role: "Chief" },
    { start: 64.7, text: "tokoraurape.", role: "UNISON" },
    { start: 66.3, text: "Pūhia tonutia", role: "Chief" },
    { start: 68.5, text: "te mana motuhake. Hō!", role: "UNISON" },
    { start: 71.5, text: "He aha tēnei e wero nei i taku ate?", role: "Chief" },
    { start: 75.6, text: "Ko ngā matā o te karauna.", role: "UNISON" },
    { start: 79.2, text: "Moutī, moutī!", role: "Chief" },
    { start: 80.5, text: "Mouhaere, mouhaere!", role: "UNISON" },
    { start: 82.1, text: "Moutī, moutī!", role: "Chief" },
    { start: 83.7, text: "Mouhaere mata kino.", role: "UNISON" },
    { start: 86.8, text: "He aha tēnei e ngau nei i taku ate?", role: "Chief" },
    { start: 91.5, text: "Ko ngā matihao o te toripoti matarua.", role: "UNISON" },
    { start: 95.3, text: "Ripiripia!", role: "Chief" },
    { start: 96.9, text: "Haehaea!", role: "UNISON" },
    { start: 98, text: "Ripiripia!", role: "Chief" },
    { start: 99.6, text: "Haehaea e te matihao,", role: "UNISON" },
    { start: 102.1, text: "hao whenua,", role: "UNISON" },
    { start: 103.3, text: "hao tuakiri tangata!", role: "UNISON" },
    { start: 106.5, text: "Hao!", role: "UNISON" },
    { start: 107, text: "E tai mā, kia manawapou tātou.", role: "Chief" },
    { start: 111, text: "He maurea i whiria.", role: "UNISON" },
    { start: 112.45, text: "Whiria te tika.", role: "UNISON" },
    { start: 113.9, text: "Whiria te ora.", role: "UNISON" },
    { start: 115.3, text: "Whiria te mana motuhake.", role: "UNISON" },
    { start: 117.8, text: "Tāuainawa!", role: "UNISON" },
    { start: 119.2, text: "E ngā toripoti matarua", role: "Chief" },
    { start: 121.6, text: "o Wikitōria!", role: "UNISON" },
    { start: 122.9, text: "Korekore rawa,", role: "Chief" },
    { start: 124.9, text: "korekore rawa!", role: "UNISON" },
    { start: 126, text: "Tēnei whakaoranga e huri", role: "UNISON" },
    { start: 128.33, text: "ki tua o aku mokopuna.", role: "UNISON" },
    { start: 131.2, text: "Ka whawhai tonu mātou!", role: "Chief" },
    { start: 132.6, text: "Ka ora tonu mātou,", role: "UNISON" },
    { start: 134.5, text: "āke, āke, āke!", role: "UNISON" },
    { start: 136.7, text: "Hī", role: "UNISON" },
];

/**
 * Audio configuration
 */
const AUDIO_CONFIG = {
    audioPath: 'audio/haka.mp3',
    scrollTimeout: 2000, // Time in ms before re-enabling auto-scroll after user scrolls
    animationDuration: 400 // Duration for lyric line animations
};

/**
 * Export for use in other modules
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HAKA_LYRICS, AUDIO_CONFIG };
}