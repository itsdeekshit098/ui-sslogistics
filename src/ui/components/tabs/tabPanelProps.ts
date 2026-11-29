/** The attributes that tie a panel to its tab: spread them on the element that holds the content. */
export function tabPanelProps(value: string, idPrefix = "tabs") {
  return { role: "tabpanel", id: `${idPrefix}-panel-${value}`, "aria-labelledby": `${idPrefix}-tab-${value}` } as const;
}
