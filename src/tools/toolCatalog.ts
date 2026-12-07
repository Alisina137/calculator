export const tools = [
  {id:"percentage",group:"everyday",icon:{ios:"percent",android:"percent",web:"percent"},title:"percentage",desc:"percentageDesc",href:"/tools/percentage"},
  {id:"discount",group:"everyday",icon:{ios:"tag",android:"sell",web:"sell"},title:"discount",desc:"discountDesc",href:"/tools/discount"},
  {id:"unit",group:"everyday",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"unitConverter",desc:"unitConverterDesc",href:"/tools/unit-converter"},
  {id:"age",group:"dates",icon:{ios:"birthday.cake",android:"cake",web:"cake"},title:"age",desc:"ageDesc",href:"/tools/age"},
  {id:"date",group:"dates",icon:{ios:"calendar",android:"calendar_month",web:"calendar_month"},title:"date",desc:"dateDesc",href:"/tools/date"},
  {id:"tip",group:"everyday",icon:{ios:"percent",android:"percent",web:"percent"},title:"tip",desc:"tipDesc",href:"/tools/tip"},
  {id:"tax",group:"finance",icon:{ios:"tag",android:"sell",web:"sell"},title:"tax",desc:"taxDesc",href:"/tools/tax"},
  {id:"loan",group:"finance",icon:{ios:"calendar",android:"calendar_month",web:"calendar_month"},title:"loan",desc:"loanDesc",href:"/tools/loan"},
  {id:"savings",group:"finance",icon:{ios:"percent",android:"percent",web:"percent"},title:"savings",desc:"savingsDesc",href:"/tools/savings"},
  {id:"profit",group:"finance",icon:{ios:"tag",android:"sell",web:"sell"},title:"profit",desc:"profitDesc",href:"/tools/profit"},
  {id:"unitPrice",group:"everyday",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"unitPrice",desc:"unitPriceDesc",href:"/tools/unit-price"},
  {id:"currency",group:"finance",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"currency",desc:"currencyDesc",href:"/tools/currency"}
] as const;
export const toolGroups = ["everyday","finance","dates"] as const;
export type ToolGroup = typeof toolGroups[number];
