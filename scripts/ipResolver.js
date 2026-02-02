export async function getLanIp() {
  return new Promise((resolve) => {
    const ipSet = new Set();
    const rtc = new RTCPeerConnection({
      iceServers: []
    });

    rtc.createDataChannel("dummy");
    
    let resolved = false;

    rtc.onicecandidate = (event) => {
      if (!event || !event.candidate || !event.candidate.candidate) {
        if (!event.candidate && !resolved) {
          resolved = true;
          resolveIp();
        }
        return;
      }

      const candidate = event.candidate.candidate;
      const ipMatch = candidate.match(/([0-9]{1,3}(\.[0-9]{1,3}){3})/);

      if (ipMatch) {
        ipSet.add(ipMatch[1]);
      }
    };

    rtc.createOffer()
      .then((offer) => rtc.setLocalDescription(offer))
      .catch(() => {
        resolve(null);
      });

    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolveIp();
      }
    }, 1500);

    function resolveIp() {
      rtc.close();

      const ips = Array.from(ipSet).filter(
        (ip) => ip !== "127.0.0.1" && ip !== "0.0.0.0"
      );

      const preferred =
        ips.find((ip) => ip.startsWith("192.168.")) ||
        ips.find((ip) => ip.startsWith("10.")) ||
        ips.find((ip) => ip.startsWith("172.")) ||
        ips[0];

      resolve(preferred || null);
    }
  });
}