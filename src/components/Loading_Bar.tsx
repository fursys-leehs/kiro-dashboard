interface Props {
  isLoading: boolean;
}

export function Loading_Bar({ isLoading }: Props) {
  if (!isLoading) return null;
  return (
    <div className="loading-bar-wrap">
      <div className="loading-bar" />
    </div>
  );
}
