"""Catalogo Buoni Propositi 2027: 5 livelli a difficoltà crescente, un obiettivo alla volta scelto da una lista."""

PROPOSITI_ANNO = 2027
PROPOSITI_FINE = "2027-12-31"

PROPOSITI_LIVELLI = [
    {"livello": 1, "nome": "Riscaldamento", "premio": 3},
    {"livello": 2, "nome": "Ritmo", "premio": 3},
    {"livello": 3, "nome": "Costanza", "premio": 6},
    {"livello": 4, "nome": "Determinazione", "premio": 6},
    {"livello": 5, "nome": "Leggenda", "premio": 12},
]

# metrica: lezioni | mattina | attivita (chiave attività) | attivita_diverse | stessa_attivita
#          | doppiette | settimane (min lezioni a settimana) | mesi (min lezioni al mese)
PROPOSITI_OBIETTIVI = [
    # LIVELLO 1
    {"id": "l1_lezioni", "livello": 1, "titolo": "Si parte!", "descrizione": "Fai 4 lezioni", "metrica": "lezioni", "target": 4},
    {"id": "l1_settimane", "livello": 1, "titolo": "Due su due", "descrizione": "Almeno 2 lezioni a settimana per 2 settimane", "metrica": "settimane", "min": 2, "target": 2},
    {"id": "l1_varieta", "livello": 1, "titolo": "Assaggio", "descrizione": "Prova 2 attività diverse", "metrica": "attivita_diverse", "target": 2},
    {"id": "l1_mattina", "livello": 1, "titolo": "Buongiorno!", "descrizione": "Fai 2 lezioni al mattino (prima di mezzogiorno)", "metrica": "mattina", "target": 2},
    {"id": "l1_powerfunk", "livello": 1, "titolo": "Prova il Power Funk", "descrizione": "Fai 2 lezioni di Power Funk con Luca", "metrica": "attivita", "attivita": "power_funk", "target": 2},
    # LIVELLO 2
    {"id": "l2_lezioni", "livello": 2, "titolo": "Presa di ritmo", "descrizione": "Fai 8 lezioni", "metrica": "lezioni", "target": 8},
    {"id": "l2_settimane", "livello": 2, "titolo": "Mese costante", "descrizione": "Almeno 2 lezioni a settimana per 4 settimane", "metrica": "settimane", "min": 2, "target": 4},
    {"id": "l2_tris", "livello": 2, "titolo": "Settimana piena", "descrizione": "Almeno 3 lezioni a settimana per 2 settimane", "metrica": "settimane", "min": 3, "target": 2},
    {"id": "l2_varieta", "livello": 2, "titolo": "Esploratore", "descrizione": "Prova 3 attività diverse", "metrica": "attivita_diverse", "target": 3},
    {"id": "l2_mattina", "livello": 2, "titolo": "Sveglia presto", "descrizione": "Fai 4 lezioni al mattino (prima di mezzogiorno)", "metrica": "mattina", "target": 4},
    # LIVELLO 3
    {"id": "l3_lezioni", "livello": 3, "titolo": "Quota 15", "descrizione": "Fai 15 lezioni", "metrica": "lezioni", "target": 15},
    {"id": "l3_settimane", "livello": 3, "titolo": "Sette su sette", "descrizione": "Almeno 2 lezioni a settimana per 7 settimane", "metrica": "settimane", "min": 2, "target": 7},
    {"id": "l3_tris", "livello": 3, "titolo": "Tris", "descrizione": "Almeno 3 lezioni a settimana per 4 settimane", "metrica": "settimane", "min": 3, "target": 4},
    {"id": "l3_varieta", "livello": 3, "titolo": "Tuttofare", "descrizione": "Prova 4 attività diverse", "metrica": "attivita_diverse", "target": 4},
    {"id": "l3_specialista", "livello": 3, "titolo": "Specialista", "descrizione": "Fai 10 lezioni della stessa attività", "metrica": "stessa_attivita", "target": 10},
    # LIVELLO 4
    {"id": "l4_lezioni", "livello": 4, "titolo": "Quota 22", "descrizione": "Fai 22 lezioni", "metrica": "lezioni", "target": 22},
    {"id": "l4_settimane", "livello": 4, "titolo": "Dieci settimane di ferro", "descrizione": "Almeno 2 lezioni a settimana per 10 settimane", "metrica": "settimane", "min": 2, "target": 10},
    {"id": "l4_tris", "livello": 4, "titolo": "Tris continuo", "descrizione": "Almeno 3 lezioni a settimana per 7 settimane", "metrica": "settimane", "min": 3, "target": 7},
    {"id": "l4_specialista", "livello": 4, "titolo": "Maestro di stile", "descrizione": "Fai 15 lezioni della stessa attività", "metrica": "stessa_attivita", "target": 15},
    {"id": "l4_mesi", "livello": 4, "titolo": "Tre mesi pieni", "descrizione": "Almeno 6 lezioni al mese per 3 mesi", "metrica": "mesi", "min": 6, "target": 3},
    {"id": "l4_doppiette", "livello": 4, "titolo": "Doppio turno", "descrizione": "Fai due lezioni nello stesso giorno, per 2 volte", "metrica": "doppiette", "target": 2},
    # LIVELLO 5
    {"id": "l5_lezioni", "livello": 5, "titolo": "Quota 30", "descrizione": "Fai 30 lezioni", "metrica": "lezioni", "target": 30},
    {"id": "l5_settimane", "livello": 5, "titolo": "Inarrestabile", "descrizione": "Almeno 2 lezioni a settimana per 14 settimane", "metrica": "settimane", "min": 2, "target": 14},
    {"id": "l5_tris", "livello": 5, "titolo": "Macchina", "descrizione": "Almeno 3 lezioni a settimana per 10 settimane", "metrica": "settimane", "min": 3, "target": 10},
    {"id": "l5_specialista", "livello": 5, "titolo": "Cintura nera", "descrizione": "Fai 25 lezioni della stessa attività", "metrica": "stessa_attivita", "target": 25},
    {"id": "l5_mesi", "livello": 5, "titolo": "Quattro mesi da campione", "descrizione": "Almeno 8 lezioni al mese per 4 mesi", "metrica": "mesi", "min": 8, "target": 4},
    {"id": "l5_mattina", "livello": 5, "titolo": "Re dell'alba", "descrizione": "Fai 20 lezioni al mattino (prima di mezzogiorno)", "metrica": "mattina", "target": 20},
]
