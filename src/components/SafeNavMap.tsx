const assetPathPrefix = '/assets';
const imgSafeNavMap = `${assetPathPrefix}/36878.svg`;
const imgVector = `${assetPathPrefix}/6c01a.svg`;
const imgVector1 = `${assetPathPrefix}/92380.svg`;
const imgGroup = `${assetPathPrefix}/3aabc.svg`;
const imgGroup1 = `${assetPathPrefix}/31cb5.svg`;
const imgGroup2 = `${assetPathPrefix}/2fdbb.svg`;
const imgGroup3 = `${assetPathPrefix}/57e5a.svg`;
const imgVector2 = `${assetPathPrefix}/ec746.svg`;
const imgVector3 = `${assetPathPrefix}/d9de3.svg`;
const imgVector4 = `${assetPathPrefix}/ffbed.svg`;
const imgVector5 = `${assetPathPrefix}/512fa.svg`;
const imgVector6 = `${assetPathPrefix}/5e3f2.svg`;

/** SafeNav decision map (Figma "Image - SafeNav decision map with four stages and travel route"). */
export function SafeNavMap({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-[826.75/497.575] w-full overflow-hidden ${className}`}>
      <img
        alt="SafeNav decision map with four stages and travel route"
        className="absolute inset-0 size-full object-cover"
        src={imgSafeNavMap}
      />
      <div className="absolute inset-[18.46%_6.94%_25.38%_7.41%]">
        <img alt="" className="size-full max-w-none" src={imgVector} />
      </div>
      <div className="absolute inset-[18.46%_6.94%_25.38%_7.41%]">
        <img alt="" className="size-full max-w-none" src={imgVector1} />
      </div>
      <div className="absolute inset-[72.62%_91.39%_23.38%_6.2%]">
        <img alt="" className="size-full max-w-none" src={imgGroup} />
      </div>
      <div className="absolute inset-[47.23%_72.41%_48.77%_25.19%]">
        <img alt="" className="size-full max-w-none" src={imgGroup1} />
      </div>
      <div className="absolute inset-[62.62%_48.8%_33.38%_48.8%]">
        <img alt="" className="size-full max-w-none" src={imgGroup2} />
      </div>
      <div className="absolute inset-[36.46%_23.33%_59.54%_74.26%]">
        <img alt="" className="size-full max-w-none" src={imgGroup3} />
      </div>

      {/* 01 / EXPLORE */}
      <div className="contents">
        <div className="absolute inset-[11.54%_69.07%_69.08%_6.85%]">
          <img alt="" className="size-full max-w-none" src={imgVector2} />
        </div>
        <p className="absolute inset-[14.31%_84.16%_83.48%_8.7%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          01 / EXPLORE
        </p>
        <p className="absolute inset-[19.69%_82.1%_78.1%_8.7%] font-['Inter:Regular'] text-[7px] text-[#121416] sm:text-[9.186px] whitespace-nowrap">
          What is possible?
        </p>
        <p className="absolute inset-[24.15%_78.72%_73.64%_8.7%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          Places, time, movement
        </p>
      </div>

      {/* 02 / CONTEXTUALIZE */}
      <div className="contents">
        <div className="absolute inset-[10%_6.76%_66.31%_65.28%]">
          <img alt="" className="size-full max-w-none" src={imgVector3} />
        </div>
        <p className="absolute inset-[13.23%_20.8%_84.56%_67.59%] font-['Inter:Regular'] text-[7px] text-[#b9c0ba] sm:text-[9.186px] whitespace-nowrap">
          02 / CONTEXTUALIZE
        </p>
        <p className="absolute inset-[18.92%_17.53%_78.87%_67.59%] font-['Inter:Regular'] text-[7px] text-white sm:text-[9.186px] whitespace-nowrap">
          What changes the decision?
        </p>
        <p className="absolute inset-[24.31%_17.77%_73.48%_67.59%] font-['Inter:Regular'] text-[7px] text-[#b9c0ba] sm:text-[9.186px] whitespace-nowrap">
          Safety signals + constraints
        </p>
        <div className="absolute inset-[26.77%_10.46%_70.46%_87.87%]">
          <img alt="" className="size-full max-w-none" src={imgVector4} />
        </div>
      </div>

      {/* 03 / PLAN */}
      <div className="contents">
        <div className="absolute inset-[63.85%_11.85%_16.77%_62.96%]">
          <img alt="" className="size-full max-w-none" src={imgVector5} />
        </div>
        <p className="absolute inset-[66.92%_29.28%_30.87%_65.28%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          03 / PLAN
        </p>
        <p className="absolute inset-[72.46%_27.83%_25.33%_65.28%] font-['Inter:Regular'] text-[7px] text-[#121416] sm:text-[9.186px] whitespace-nowrap">
          What can fit?
        </p>
        <p className="absolute inset-[76.92%_19.97%_20.87%_65.28%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          Stops, routes, commitments
        </p>
      </div>

      {/* 04 / NAVIGATE */}
      <div className="contents">
        <div className="absolute inset-[60%_67.78%_20.62%_9.26%]">
          <img alt="" className="size-full max-w-none" src={imgVector6} />
        </div>
        <p className="absolute inset-[63.08%_80.66%_34.71%_11.48%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          04 / NAVIGATE
        </p>
        <p className="absolute inset-[68.62%_82.59%_29.17%_11.48%] font-['Inter:Regular'] text-[7px] text-[#121416] sm:text-[9.186px] whitespace-nowrap">
          What now?
        </p>
        <p className="absolute inset-[73.23%_78.12%_24.56%_11.48%] font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
          The next safe move
        </p>
      </div>

      <p className="absolute inset-[6.46%_40.75%_91.33%_40.74%] text-center font-['Inter:Regular'] text-[7px] text-[#5f6761] sm:text-[9.186px] whitespace-nowrap">
        SAFE TRAVEL IS A DECISION LOOP
      </p>
    </div>
  );
}
