import 'react-photo-view/dist/react-photo-view.css';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import { getMediaUrl } from '../../utils/utils';

const PostMedia = ({ images = [] }) => {
    const count = images.length;

    if (!count) return null;

    // 1 Image
    if (count === 1) {
        return (
            <PhotoProvider>
                <div className="w-full">
                    <PhotoView src={getMediaUrl(images[0])}>
                        <img
                            src={getMediaUrl(images[0])}
                            alt=""
                            className="w-full max-h-125 object-cover"
                        />
                    </PhotoView>
                </div>
            </PhotoProvider>
        );
    }

    // 2 Images
    if (count === 2) {
        return (
            <PhotoProvider>
                <div className="grid grid-cols-2 gap-1">
                    {images.map((img, index) => (
                        <PhotoView src={getMediaUrl(img)} key={index}>
                            <img

                                src={getMediaUrl(img)}
                                alt=""
                                className="w-full h-75 object-cover"
                            />
                        </PhotoView>
                    ))}
                </div>
            </PhotoProvider>
        );
    }

    // 3 Images
    if (count === 3) {
        return (
            <PhotoProvider>
                <div className="grid gap-1">
                    <PhotoView src={getMediaUrl(images[0])}>
                        <img
                            src={getMediaUrl(images[0])}
                            alt=""
                            className="w-full h-75 object-cover"
                        />
                    </PhotoView>

                    <div className="grid grid-cols-2 gap-1">
                        <PhotoView src={getMediaUrl(images[1])}>
                            <img
                                src={getMediaUrl(images[1])}
                                alt=""
                                className="w-full h-50 object-cover"
                            />
                        </PhotoView>

                        <PhotoView src={getMediaUrl(images[2])}>
                            <img
                                src={getMediaUrl(images[2])}
                                alt=""
                                className="w-full h-50 object-cover"
                            />
                        </PhotoView>
                    </div>
                </div>
            </PhotoProvider>
        );
    }

    // 4+ Images
    return (
        <PhotoProvider>
            <div className="grid gap-1">
                <PhotoView src={getMediaUrl(images[0])}>
                    <img
                        src={getMediaUrl(images[0])}
                        alt=""
                        className="w-full h-75 object-cover"
                    />
                </PhotoView>

                <div className="grid grid-cols-2 gap-1">
                    <PhotoView src={getMediaUrl(images[1])}>
                        <img
                            src={getMediaUrl(images[1])}
                            alt=""
                            className="w-full h-50 object-cover"
                        />
                    </PhotoView>

                    <PhotoView src={getMediaUrl(images[2])}>
                        <div className="relative">
                            <img
                                src={getMediaUrl(images[2])}
                                alt=""
                                className="w-full h-50 object-cover"
                            />

                            <button
                                className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-3xl font-bold"
                            >
                                +{count - 3}
                            </button>

                        </div>
                    </PhotoView>

                    {/* Hidden images so PhotoProvider knows about them */}
                    {images.slice(3).map((img, index) => (
                        <PhotoView
                            key={index}
                            src={getMediaUrl(img)}
                        >
                            <img
                                src={getMediaUrl(img)}
                                alt=""
                                className="hidden"
                            />
                        </PhotoView>
                    ))}
                </div>
            </div>
        </PhotoProvider>
    );
}

export default PostMedia;