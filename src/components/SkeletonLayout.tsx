// Skeleton.tsx
import React from "react";

interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    style?: React.CSSProperties;
    circle?: boolean;
}

const Skeleton: React.FC<SkeletonProps> = ({ width = "100%", height = 20, style, circle }) => {
    const skeletonStyle: React.CSSProperties = {
        width,
        height,
        borderRadius: circle ? "50%" : 4,
        backgroundColor: "#e0e0e0",
        marginBottom: 8,
        animation: "pulse 1.5s infinite ease-in-out",
        ...style,
    };

    return (
        <>
            <div style={skeletonStyle} />
            <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
      `}</style>
        </>
    );
};

export default Skeleton;