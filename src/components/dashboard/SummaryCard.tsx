import {ReactNode} from "react";

interface Props {
  title: string;
  value: string | number;
  icon: ReactNode;
}

export default function SummaryCard({title, value, icon}: Props) {
  return (
    <div
      className="
      bg-white
      border
      border-gray-200
      rounded-xl
      p-5
      shadow-sm
      transition
      duration-300
      hover:scale-105
      hover:shadow-lg
      "
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h2
            className="
          mt-2
          text-3xl
          font-bold
          text-gray-800
          "
          >
            {value}
          </h2>
        </div>

        <div
          className="
        text-3xl
        text-blue-600
        "
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
