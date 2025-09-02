import React from 'react';
import type { JournalEntry } from '../types';

type JournalCalendarEntryProps = {
  journal: JournalEntry;
  setSelectedJournal: (journal: JournalEntry) => void;
};

const JournalCalendarEntry: React.FC<JournalCalendarEntryProps> = ({
  journal,
  setSelectedJournal,
}) => {
  return (
    <div className='journal-entry' onClick={() => setSelectedJournal(journal)}>
      <div className='stars'>
        {'★'.repeat(Math.floor(journal.rating))}
        {journal.rating % 1 ? '☆' : ''}
      </div>
      <img src={journal.imgUrl} alt='journal' className='journal-img' />
      <div className='categories'>
        {journal.categories.map((cat, idx) => (
          <span key={idx} className={`category-badge-${idx % 3}`}>
            {cat[0]}
          </span>
        ))}
      </div>
    </div>
  );
};

export default JournalCalendarEntry;
