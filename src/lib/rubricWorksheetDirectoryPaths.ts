// Shared canonical destinations; do not import the archive renderer in the live reader.
export const RUBRIC_WORKSHEET_INDEX_PATH = 'resources/rubric-worksheets.html';
export const rubricWorksheetEntryId = (slug: string) => 'rubric-worksheet-' + slug;
export const rubricWorksheetDirectoryPath = (slug: string) => '/learn/rubric-worksheets#' + rubricWorksheetEntryId(slug);
