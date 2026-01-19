import { Note } from "@/store/noteStore";

export interface AnalyticsMetrics {
  totalNotes: number;
  totalVersions: number;
  averageWordCount: number;
  mostEditedNote: {
    note: Note;
    versionCount: number;
  } | null;
  lastEditedTime: number;
  notesByWordCount: Array<{
    note: Note;
    wordCount: number;
  }>;
  editsPerNote: Array<{
    noteId: string;
    title: string;
    editCount: number;
  }>;
}

/**
 * Calculate word count from HTML content (TipTap output)
 */
export function calculateWordCount(content: string): number {
  // Create a temporary div to parse HTML
  if (typeof document === 'undefined') return 0;
  
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = content;
  const textContent = tempDiv.textContent || tempDiv.innerText || '';
  
  // Split by whitespace and filter out empty strings
  return textContent.trim().split(/\s+/).filter(word => word.length > 0).length;
}

/**
 * Compute analytics metrics from notes
 */
export function computeAnalytics(notes: Note[]): AnalyticsMetrics {
  if (notes.length === 0) {
    return {
      totalNotes: 0,
      totalVersions: 0,
      averageWordCount: 0,
      mostEditedNote: null,
      lastEditedTime: 0,
      notesByWordCount: [],
      editsPerNote: [],
    };
  }

  // Total notes
  const totalNotes = notes.length;

  // Total versions across all notes
  const totalVersions = notes.reduce((sum, note) => sum + note.versions.length, 0);

  // Calculate word counts for all notes
  const notesWithWordCount = notes.map(note => ({
    note,
    wordCount: calculateWordCount(note.content),
  }));

  // Average word count per note
  const totalWords = notesWithWordCount.reduce((sum, { wordCount }) => sum + wordCount, 0);
  const averageWordCount = Math.round(totalWords / totalNotes);

  // Most edited note (highest versions count)
  const mostEditedNote = notes.reduce((prev, current) => {
    const prevVersionCount = prev.versions.length;
    const currentVersionCount = current.versions.length;
    return currentVersionCount > prevVersionCount ? current : prev;
  });

  // Last edited time across all notes
  const lastEditedTime = Math.max(...notes.map(note => note.updatedAt));

  // Notes sorted by word count (for potential use)
  const notesByWordCount = notesWithWordCount
    .sort((a, b) => b.wordCount - a.wordCount)
    .slice(0, 10); // Top 10 notes by word count

  // Edits per note for chart
  const editsPerNote = notes
    .map(note => ({
      noteId: note.id,
      title: note.title.length > 30 ? note.title.substring(0, 30) + '...' : note.title,
      editCount: note.versions.length,
    }))
    .sort((a, b) => b.editCount - a.editCount)
    .slice(0, 10); // Top 10 most edited notes

  return {
    totalNotes,
    totalVersions,
    averageWordCount,
    mostEditedNote: {
      note: mostEditedNote,
      versionCount: mostEditedNote.versions.length,
    },
    lastEditedTime,
    notesByWordCount,
    editsPerNote,
  };
}
