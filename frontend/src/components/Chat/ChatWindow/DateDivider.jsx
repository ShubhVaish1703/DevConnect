const DateDivider = ({ label }) => {
    return (
        <div className="flex justify-center py-2">
            <div className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-full">
                {label}
            </div>
        </div>
    );
};

export default DateDivider;