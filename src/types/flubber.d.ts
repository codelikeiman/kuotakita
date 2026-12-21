declare module "flubber" {
  export function interpolate(
    fromShape: string,
    toShape: string,
    options?: { maxSegmentLength?: number; single?: boolean; string?: boolean }
  ): (t: number) => string;
}
