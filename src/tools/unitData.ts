export type UnitCategoryId =
  | "length"
  | "mass"
  | "area"
  | "volume"
  | "temperature"
  | "speed"
  | "data"
  | "time" | "pressure" | "energy" | "power" | "angle" | "frequency" | "force" | "acceleration" | "fuelEconomy";

export type UnitDefinition = {
  id: string;
  fa: string;
  en: string;
  symbol: string;
  factor?: number;
};

export type UnitCategory = {
  id: UnitCategoryId;
  fa: string;
  en: string;
  units: UnitDefinition[];
};

export const unitCategories: UnitCategory[] = [
  {
    id: "length",
    fa: "طول",
    en: "Length",
    units: [
      { id: "meter", fa: "متر", en: "Meter", symbol: "m", factor: 1 },
      { id: "kilometer", fa: "کیلومتر", en: "Kilometer", symbol: "km", factor: 1000 },
      { id: "centimeter", fa: "سانتی‌متر", en: "Centimeter", symbol: "cm", factor: 0.01 },
      { id: "millimeter", fa: "میلی‌متر", en: "Millimeter", symbol: "mm", factor: 0.001 },
      { id: "inch", fa: "اینچ", en: "Inch", symbol: "in", factor: 0.0254 },
      { id: "foot", fa: "فوت", en: "Foot", symbol: "ft", factor: 0.3048 },
      { id: "yard", fa: "یارد", en: "Yard", symbol: "yd", factor: 0.9144 },
      { id: "mile", fa: "مایل", en: "Mile", symbol: "mi", factor: 1609.344 }
    ]
  },
  {
    id: "mass",
    fa: "وزن / جرم",
    en: "Mass / weight",
    units: [
      { id: "kilogram", fa: "کیلوگرم", en: "Kilogram", symbol: "kg", factor: 1 },
      { id: "gram", fa: "گرم", en: "Gram", symbol: "g", factor: 0.001 },
      { id: "milligram", fa: "میلی‌گرم", en: "Milligram", symbol: "mg", factor: 0.000001 },
      { id: "tonne", fa: "تن", en: "Tonne", symbol: "t", factor: 1000 },
      { id: "pound", fa: "پوند", en: "Pound", symbol: "lb", factor: 0.45359237 },
      { id: "ounce", fa: "اونس", en: "Ounce", symbol: "oz", factor: 0.028349523125 }
    ]
  },
  {
    id: "area",
    fa: "مساحت",
    en: "Area",
    units: [
      { id: "squareMeter", fa: "متر مربع", en: "Square meter", symbol: "m²", factor: 1 },
      { id: "squareKilometer", fa: "کیلومتر مربع", en: "Square kilometer", symbol: "km²", factor: 1000000 },
      { id: "hectare", fa: "هکتار", en: "Hectare", symbol: "ha", factor: 10000 },
      { id: "acre", fa: "ایکر", en: "Acre", symbol: "ac", factor: 4046.8564224 },
      { id: "squareFoot", fa: "فوت مربع", en: "Square foot", symbol: "ft²", factor: 0.09290304 }
    ]
  },
  {
    id: "volume",
    fa: "حجم",
    en: "Volume",
    units: [
      { id: "liter", fa: "لیتر", en: "Liter", symbol: "L", factor: 1 },
      { id: "milliliter", fa: "میلی‌لیتر", en: "Milliliter", symbol: "mL", factor: 0.001 },
      { id: "cubicMeter", fa: "متر مکعب", en: "Cubic meter", symbol: "m³", factor: 1000 },
      { id: "usGallon", fa: "گالن آمریکا", en: "US gallon", symbol: "gal", factor: 3.785411784 },
      { id: "cup", fa: "پیمانه", en: "Cup", symbol: "cup", factor: 0.2365882365 }
    ]
  },
  {
    id: "temperature",
    fa: "دما",
    en: "Temperature",
    units: [
      { id: "celsius", fa: "سانتی‌گراد", en: "Celsius", symbol: "°C" },
      { id: "fahrenheit", fa: "فارنهایت", en: "Fahrenheit", symbol: "°F" },
      { id: "kelvin", fa: "کلوین", en: "Kelvin", symbol: "K" }
    ]
  },
  {
    id: "speed",
    fa: "سرعت",
    en: "Speed",
    units: [
      { id: "kmh", fa: "کیلومتر بر ساعت", en: "Kilometers/hour", symbol: "km/h", factor: 1 },
      { id: "mps", fa: "متر بر ثانیه", en: "Meters/second", symbol: "m/s", factor: 3.6 },
      { id: "mph", fa: "مایل بر ساعت", en: "Miles/hour", symbol: "mph", factor: 1.609344 },
      { id: "knot", fa: "گره دریایی", en: "Knot", symbol: "kn", factor: 1.852 }
    ]
  },
  {
    id: "data",
    fa: "حجم داده",
    en: "Data",
    units: [
      { id: "byte", fa: "بایت", en: "Byte", symbol: "B", factor: 1 },
      { id: "kilobyte", fa: "کیلوبایت", en: "Kilobyte", symbol: "KB", factor: 1024 },
      { id: "megabyte", fa: "مگابایت", en: "Megabyte", symbol: "MB", factor: 1048576 },
      { id: "gigabyte", fa: "گیگابایت", en: "Gigabyte", symbol: "GB", factor: 1073741824 },
      { id: "terabyte", fa: "ترابایت", en: "Terabyte", symbol: "TB", factor: 1099511627776 }
    ]
  },
  {
    id: "time",
    fa: "زمان",
    en: "Time",
    units: [
      { id: "second", fa: "ثانیه", en: "Second", symbol: "s", factor: 1 },
      { id: "minute", fa: "دقیقه", en: "Minute", symbol: "min", factor: 60 },
      { id: "hour", fa: "ساعت", en: "Hour", symbol: "h", factor: 3600 },
      { id: "day", fa: "روز", en: "Day", symbol: "day", factor: 86400 },
      { id: "week", fa: "هفته", en: "Week", symbol: "week", factor: 604800 }
    ]
  },
{"id":"pressure","fa":"فشار","en":"Pressure","units":[{"id":"pascal","fa":"پاسکال","en":"Pascal","symbol":"Pa","factor":1},{"id":"kilopascal","fa":"کیلوپاسکال","en":"Kilopascal","symbol":"kPa","factor":1000},{"id":"bar","fa":"بار","en":"Bar","symbol":"bar","factor":100000},{"id":"atmosphere","fa":"اتمسفر","en":"Atmosphere","symbol":"atm","factor":101325},{"id":"psi","fa":"پوند بر اینچ مربع","en":"Pounds per square inch","symbol":"psi","factor":6894.757293168}]},
{"id":"energy","fa":"انرژی","en":"Energy","units":[{"id":"joule","fa":"ژول","en":"Joule","symbol":"J","factor":1},{"id":"kilojoule","fa":"کیلوژول","en":"Kilojoule","symbol":"kJ","factor":1000},{"id":"calorie","fa":"کالری","en":"Calorie (thermochemical)","symbol":"cal","factor":4.184},{"id":"kilocalorie","fa":"کیلوکالری","en":"Kilocalorie","symbol":"kcal","factor":4184},{"id":"wattHour","fa":"وات ساعت","en":"Watt-hour","symbol":"Wh","factor":3600},{"id":"kilowattHour","fa":"کیلووات ساعت","en":"Kilowatt-hour","symbol":"kWh","factor":3600000}]},
{"id":"power","fa":"توان","en":"Power","units":[{"id":"watt","fa":"وات","en":"Watt","symbol":"W","factor":1},{"id":"kilowatt","fa":"کیلووات","en":"Kilowatt","symbol":"kW","factor":1000},{"id":"megawatt","fa":"مگاوات","en":"Megawatt","symbol":"MW","factor":1000000},{"id":"horsepower","fa":"اسب بخار","en":"Mechanical horsepower","symbol":"hp","factor":745.6998715822702}]},
{"id":"angle","fa":"زاویه","en":"Angle","units":[{"id":"degree","fa":"درجه","en":"Degree","symbol":"°","factor":0.017453292519943295},{"id":"radian","fa":"رادیان","en":"Radian","symbol":"rad","factor":1},{"id":"gradian","fa":"گرادیان","en":"Gradian","symbol":"gon","factor":0.015707963267948967},{"id":"turn","fa":"دور","en":"Turn","symbol":"rev","factor":6.283185307179586}]},
{"id":"frequency","fa":"فرکانس","en":"Frequency","units":[{"id":"hertz","fa":"هرتز","en":"Hertz","symbol":"Hz","factor":1},{"id":"kilohertz","fa":"کیلوهرتز","en":"Kilohertz","symbol":"kHz","factor":1000},{"id":"megahertz","fa":"مگاهرتز","en":"Megahertz","symbol":"MHz","factor":1000000},{"id":"gigahertz","fa":"گیگاهرتز","en":"Gigahertz","symbol":"GHz","factor":1000000000},{"id":"rpm","fa":"دور بر دقیقه","en":"Revolutions per minute","symbol":"rpm","factor":0.016666666666666666}]},
{"id":"force","fa":"نیرو","en":"Force","units":[{"id":"newton","fa":"نیوتن","en":"Newton","symbol":"N","factor":1},{"id":"kilonewton","fa":"کیلونیوتن","en":"Kilonewton","symbol":"kN","factor":1000},{"id":"poundForce","fa":"پوند نیرو","en":"Pound-force","symbol":"lbf","factor":4.4482216152605},{"id":"kilogramForce","fa":"کیلوگرم نیرو","en":"Kilogram-force","symbol":"kgf","factor":9.80665}]},
{"id":"acceleration","fa":"شتاب","en":"Acceleration","units":[{"id":"mps2","fa":"متر بر مجذور ثانیه","en":"Meters per second squared","symbol":"m/s²","factor":1},{"id":"fps2","fa":"فوت بر مجذور ثانیه","en":"Feet per second squared","symbol":"ft/s²","factor":0.3048},{"id":"standardGravity","fa":"شتاب گرانش استاندارد","en":"Standard gravity","symbol":"g₀","factor":9.80665}]},
{"id":"fuelEconomy","fa":"مصرف سوخت","en":"Fuel economy","units":[{"id":"literPer100km","fa":"لیتر در صد کیلومتر","en":"Liters per 100 kilometers","symbol":"L/100 km"},{"id":"kmPerLiter","fa":"کیلومتر بر لیتر","en":"Kilometers per liter","symbol":"km/L"},{"id":"mpgUS","fa":"مایل بر گالن آمریکا","en":"Miles per US gallon","symbol":"mpg US"},{"id":"mpgUK","fa":"مایل بر گالن بریتانیا","en":"Miles per imperial gallon","symbol":"mpg UK"}]}
];

export function convertUnit(
  value: number,
  category: UnitCategory,
  fromId: string,
  toId: string
): number | null {
  const from = category.units.find((unit) => unit.id === fromId);
  const to = category.units.find((unit) => unit.id === toId);
  if (!from || !to || !Number.isFinite(value)) return null;
  if (category.id === "fuelEconomy") {
    if (value <= 0) return null;
    if (fromId === toId) return value;
    const constants: Record<string, number> = { kmPerLiter: 100, mpgUS: 235.2145833333333, mpgUK: 282.480936331822 };
    const consumption = fromId === "literPer100km" ? value : constants[fromId] / value;
    const result = toId === "literPer100km" ? consumption : constants[toId] / consumption;
    return Number.isFinite(result) && result > 0 ? result : null;
  }

  if (category.id === "temperature") {
    let celsius = value;
    if (from.id === "fahrenheit") celsius = (value - 32) * (5 / 9);
    if (from.id === "kelvin") celsius = value - 273.15;

    if (celsius < -273.15 - 1e-10) return null;
    if (fromId === toId) return value;
    const result = to.id === "fahrenheit" ? celsius * (9 / 5) + 32 : to.id === "kelvin" ? celsius + 273.15 : celsius;
    return Number.isFinite(result) ? result : null;
  }

  if (from.factor == null || to.factor == null) return null;
  if (fromId === toId) return value;
  const result = value * (from.factor / to.factor);
  return Number.isFinite(result) ? result : null;
}
