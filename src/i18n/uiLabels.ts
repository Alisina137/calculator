import type { AppLanguage } from "./languages";
const labels:Record<AppLanguage,{back:string;result:string}>={
  "en": {
    "back": "Back",
    "result": "Result"
  },
  "fa": {
    "back": "بازگشت",
    "result": "نتیجه"
  },
  "ar": {
    "back": "رجوع",
    "result": "النتيجة"
  },
  "es": {
    "back": "Atrás",
    "result": "Resultado"
  },
  "fr": {
    "back": "Retour",
    "result": "Résultat"
  },
  "de": {
    "back": "Zurück",
    "result": "Ergebnis"
  },
  "pt": {
    "back": "Voltar",
    "result": "Resultado"
  },
  "ru": {
    "back": "Назад",
    "result": "Результат"
  },
  "zh": {
    "back": "返回",
    "result": "结果"
  },
  "ja": {
    "back": "戻る",
    "result": "結果"
  },
  "hi": {
    "back": "वापस",
    "result": "परिणाम"
  },
  "ur": {
    "back": "واپس",
    "result": "نتیجہ"
  },
  "tr": {
    "back": "Geri",
    "result": "Sonuç"
  },
  "it": {
    "back": "Indietro",
    "result": "Risultato"
  },
  "id": {
    "back": "Kembali",
    "result": "Hasil"
  },
  "vi": {
    "back": "Quay lại",
    "result": "Kết quả"
  },
  "nl": {
    "back": "Terug",
    "result": "Resultaat"
  },
  "pl": {
    "back": "Wstecz",
    "result": "Wynik"
  },
  "ro": {
    "back": "Înapoi",
    "result": "Rezultat"
  },
  "sv": {
    "back": "Tillbaka",
    "result": "Resultat"
  }
};
export function uiLabels(language:AppLanguage){return labels[language]??labels.en;}
