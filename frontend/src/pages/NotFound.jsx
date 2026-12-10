import { Link } from "react-router-dom";

const NotFound = () => {
    return(
        <div className="py-20 text-center max-w-md mx-auto">
            <p className="text-6xl font-extrabold text-[#FF38fc]">404</p>
            <h1 className="text-2xl font-bold mt-4">We can't seem to find that page.</h1>
            <p className="text-neutral-500 text-sm mt-2 mb-8">
                The link you followed might be broken, or the listing might have been removed.
            </p>
            <Link to = "/" className="btn-primary inline-block">
                Back to Airbnb Home
            </Link>
        </div>
    );
};

export default NotFound;