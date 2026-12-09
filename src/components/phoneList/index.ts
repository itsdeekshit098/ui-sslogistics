// The phone list row itself is `ListRow` in the UI library (`@ui/mobile/listRow`).
// What stays here knows about this app's data: the part icon picked from a
// repair's or warranty's words, and the inline plate-and-date line.
export * from "./phoneList.styled";
export { PartIcon } from "./partIcon";
export { partKind, type PartKind } from "./partIcon.utils";
