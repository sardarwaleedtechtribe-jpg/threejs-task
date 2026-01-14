import React from 'react';
import './Card.css';

const Card = ({
  number,
  suffix,
  title,
  description,
  height,
   width,
  variant,
  marginLeft
}) => {
  return (
    <div
      className={`card ${variant ? `card--${variant}` : ''}`}
      style={{ height,width, marginLeft }}
    >
      <div className="card-number">
        {number}
        {suffix && <span className="card-suffix">{suffix}</span>}
      </div>

      <div className="card-text">{title}</div>

      {description && (
        <div className="card-subtext">{description}</div>
      )}
    </div>
  );
};

const CardContainer = () => {
  const cardsData = [
    {
      number: '200',
      suffix: '+',
      title: 'universes created',
      description: '*or maybe more',
      height: '220px'  // Reduced from 260px
    },
    {
      number: '10',
      suffix: 'x',
      title: 'boost in visits,',
      description: 'connecting brands with a global audience',
      height: '230px'  // Reduced from 270px
    },
    {
      number: '12',
      suffix: ' weeks',
      title: 'average time to turn',
      description: 'ideas into realities.',
      height: '220px'  // Reduced from 260px
    },

    /* ✅ ONLY THIS CARD IS DIFFERENT */
    {
      number: '150',
      suffix: '+',
      title: 'Award making us LATAMs most awarded studio',
      height: '140px',  // Reduced from 166px
      width: '345px',
      variant: 'compact'
    },

    {
      number: '97',
      suffix: '%',
      title: 'client trust us for',
      description: 'their next project',
      height: '210px'  // Reduced from 250px
    },
    {
      number: '5',
      title: 'continents',
      description: '(until we discover more)',
      width: '140px',
      height: '190px',  // Reduced from 230px
      marginLeft: '200px'
    },
    {
      number: '6',
      suffix: '+ years',
      title: 'team turnover',
      description: 'because we value our talent',
      height: '210px'  // Reduced from 250px
    }
  ];

  return (
    <div className="cards-grid">
      {cardsData.map((card, index) => (
        <Card key={index} {...card} />
      ))}
    </div>
  );
};

export default CardContainer;
