import React, { useRef, useState, useLayoutEffect } from 'react';
import '../assets/css/JournalModal.css';
import { journalData } from '../data/journalData';

type Journal = {
  date: string;
  imgUrl: string;
  rating: number;
  description: string;
  categories: string[];
};

type Props = {
  selectedJournal: Journal | null;
  onClose: () => void;
};

const JournalModal: React.FC<Props> = ({ selectedJournal, onClose }) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const initialIndex = selectedJournal
    ? journalData.findIndex((j) => j.date === selectedJournal.date)
    : 0;

  const [current, setCurrent] = useState<number>(initialIndex);

  const scrollToIndex = (index: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const item = carousel.children[index + 1] as HTMLElement;
    if (!item) return;

    const carouselCenter = carousel.offsetWidth / 2;
    const itemCenter = item.offsetLeft + item.offsetWidth / 2;

    carousel.scrollLeft = itemCenter - carouselCenter;
  };

  useLayoutEffect(() => {
    scrollToIndex(initialIndex);
  }, [initialIndex]);

  const handleScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const children = Array.from(carousel.children).slice(
      1,
      -1
    ) as HTMLElement[];
    const center = carousel.scrollLeft + carousel.offsetWidth / 2;

    let closestIndex = 0;
    let minDistance = Infinity;

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const distance = Math.abs(center - childCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    setCurrent(closestIndex);
  };

  if (!selectedJournal) return null;

  const currentJournal = journalData[current];
  const [day, month, year] = currentJournal.date.split('/');
  const formattedDate = new Date(+year, +month - 1, +day).toLocaleDateString(
    'en-GB',
    { day: 'numeric', month: 'long' }
  );

  return (
    <div className='modal-overlay' onClick={onClose}>
      <div
        className='modal-carousel-container'
        onClick={(e) => e.stopPropagation()}
      >
        <button className='close-btn' onClick={onClose}>
          &times;
        </button>

        <div
          className='modal-carousel'
          ref={carouselRef}
          onScroll={handleScroll}
        >
          <div style={{ flex: '0 0 50%' }}></div>

          {journalData.map((journal, idx) => (
            <div
              key={journal.date}
              className={`modal-content ${idx === current ? 'selected' : ''}`}
            >
              <img src={journal.imgUrl} alt='journal' className='modal-img' />

              <div className='modal-details'>
                <div className='meta-row'>
                  <div className='categories-circle'>
                    {journal.categories.map((cat, id) => (
                      <div key={id} className='circle-avatar'>
                        {cat[0].toUpperCase()}
                      </div>
                    ))}
                  </div>

                  <div className='stars'>
                    {'★'.repeat(Math.floor(journal.rating))}
                    {journal.rating % 1 ? '☆' : ''}
                  </div>
                </div>

                <h3 className='date-text'>{formattedDate}</h3>

                <p className='description'>{journal.description}</p>

                <button className='view-post-btn'>View full post</button>
              </div>
            </div>
          ))}

          <div style={{ flex: '0 0 50%' }}></div>
        </div>
      </div>
    </div>
  );
};

export default JournalModal;
