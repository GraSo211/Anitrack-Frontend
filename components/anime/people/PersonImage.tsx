import Image from "next/image";

interface Props {
    src: string | null;
    className?: string;
}

export default function PersonImage({ src, className = "" }: Props) {
    return (
        <div className={`relative shrink-0 overflow-hidden rounded-md bg-bg-tertiary ${className}`}>
            {src && <Image src={src} alt="" fill sizes="64px" className="object-cover" />}
        </div>
    );
}
