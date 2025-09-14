<!-- 全景看图 -->
<template>
  <el-dialog
    title="任务全景照片预览"
    :visible.sync="dialogVisible"
    width="980px"
    class="no-scroll-dialog pic-viewer-Dialog"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="handleClose"
  >
    <div class="PSViewer" ref="psvdbg" id="psvdbg"></div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" size="mini" @click="handleClose">关 闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { Viewer } from "@photo-sphere-viewer/core";
import "@photo-sphere-viewer/core/index.css";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import "@photo-sphere-viewer/markers-plugin/index.css";
import facility_off from "@/assets/home/facility_off.png";
import exifr from "exifr";
export default {
  data() {
    return {
      dialogVisible: false,
      imgList: [],
      PSV: null,
      makerData: null,
      imgSelectIndex: 0
    };
  },
  mounted() {},
  methods: {
    openDialog(images, index) {
      this.dialogVisible = true;
      this.imgList = images;
      this.imgSelectIndex = index;
      this.init();
    },
    handleClose() {
      this.dialogVisible = false;
    },
    async init() {
      const self = this;
      if (this.PSV) {
        this.PSV.destroy();
      }
      await this.$nextTick();
      const img = `/uav-cloud/api/biz-base/image/get-image?id=${
        self.imgList[self.imgSelectIndex].id
      }`;
      const pl = await this.initPlugin(self.imgSelectIndex);
      this.PSV = new Viewer({
        panorama: img, // 图片路径
        container: self.$refs.psvdbg, // 容器
        loadingTxt: "加载中...",
        lang: {
          fullscreen: "全屏"
        },
        navbar: [
          {
            id: "my-button",
            content:
              '<svg t="1747294046480" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3165" width="20" height="20"><path d="M284.5184 549.888H921.6V477.8496H284.5184l276.7872-276.48L513.536 153.6 153.6 513.8944l359.936 360.2944 47.7696-47.7696-276.7872-276.48z" fill="#ffffff" p-id="3166"></path></svg>',
            title: "上一张",
            className: "custom-button",
            onClick: async viewer => {
              if (self.imgList.length <= 1) {
                return;
              }
              self.imgSelectIndex = self.imgSelectIndex - 1;
              if (self.imgSelectIndex < 0) {
                self.imgSelectIndex = self.imgList.length - 1;
              }

              viewer.setPanorama(
                `/uav-cloud/api/biz-base/image/get-image?id=${
                  self.imgList[self.imgSelectIndex].id
                }`
              );
              this.makerData.clearMarkers();
              const pl = await this.initPlugin(self.imgSelectIndex);
              
                pl.forEach(item => {
                  this.makerData.addMarker(item);
                });
            }
          },
          {
            id: "my-button2",
            content:
              '<svg t="1747294085658" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4225" width="20" height="20"><path d="M739.4816 549.888H102.4V477.8496h637.0816l-276.7872-276.48L510.464 153.6 870.4 513.8944l-359.936 360.2944-47.7696-47.7696 276.7872-276.48z" fill="#ffffff" p-id="4226"></path></svg>',
            title: "下一张",
            className: "custom-button",
            onClick: async viewer => {
              if (self.imgList.length <= 1) {
                return;
              }
              self.imgSelectIndex = self.imgSelectIndex + 1;
              if (self.imgSelectIndex > self.imgList.length - 1) {
                self.imgSelectIndex = 0;
              }
              viewer.setPanorama(
                `/uav-cloud/api/biz-base/image/get-image?id=${
                  self.imgList[self.imgSelectIndex].id
                }`
              );
              this.makerData.clearMarkers();
              const pl = await this.initPlugin(self.imgSelectIndex);
               
                pl.forEach(item => {
                  this.makerData.addMarker(item);
                });
            }
          },
          "fullscreen"
        ], // 下方导航栏
        plugins: [
          [
            MarkersPlugin,
            {
              markers: pl
            }
          ]
        ],
        size: {
          width: "100%",
          height: "500"
        }
      });
      this.makerData = this.PSV.getPlugin(MarkersPlugin);
      this.makerData.addEventListener("select-marker", async ({ marker }) => {
        this.imgSelectIndex =
          marker.config.type == "next"
            ? this.imgSelectIndex + 1
            : this.imgSelectIndex - 1;
        this.PSV.setPanorama(
          `/uav-cloud/api/biz-base/image/get-image?id=${
            self.imgList[self.imgSelectIndex].id
          }`
        );
        this.makerData.clearMarkers();
        const pl = await this.initPlugin(self.imgSelectIndex);
          pl.forEach(item => {
            this.makerData.addMarker(item);
          });
      });
    },
    // 生成全景plugin
    async initPlugin(index) {
      const configData = [];
      if(this.imgList.length<=1) {
        return configData
      }
      const currentImgData = await exifr.parse(
        `/uav-cloud/api/biz-base/image/get-image?id=${this.imgList[index].id}`
      );
      if (index == 0) {
        const nextData = await exifr.parse(
          `/uav-cloud/api/biz-base/image/get-image?id=${
            this.imgList[index + 1].id
          }`
        );
        let nextPoint = this.computeYawAndPitch(currentImgData, nextData);
        configData.push({
          id: "next-img",
          circle: 8,
          svgStyle: {
            fill: "rgba(255,255,0,0.5)",
            stroke: "#fff",
            strokeWidth: "1px"
          },
          tooltip: {
            content: this.imgList[index + 1].targetName,
            position: 'center center',
            visible: true
          },
          position: {
            yaw: nextPoint.yaw + "deg",
            pitch: nextPoint.pitch + "deg"
          },
          anchor: "center center",
          type: "next",
          index: index + 1
        });
      } else if (index == this.imgList.length - 1) {
        const nextData = await exifr.parse(
          `/uav-cloud/api/biz-base/image/get-image?id=${
            this.imgList[index - 1].id
          }`
        );
        let nextPoint = this.computeYawAndPitch(currentImgData, nextData);
        configData.push({
          id: "prve-img",
          circle: 8,
          tooltip: {
            content: this.imgList[index - 1].targetName,
            position: 'center center',
            visible: true
          },
          svgStyle: {
            fill: "rgba(255,255,0,0.5)",
            stroke: "#fff",
            strokeWidth: "1px"
          },
          position: {
            yaw: nextPoint.yaw + "deg",
            pitch: nextPoint.pitch + "deg"
          },
          anchor: "center center",
          type: "prve",
          index: index - 1
        });
      } else {
        const nextData = await exifr.parse(
          `/uav-cloud/api/biz-base/image/get-image?id=${
            this.imgList[index + 1].id
          }`
        );
        const prevData = await exifr.parse(
          `/uav-cloud/api/biz-base/image/get-image?id=${
            this.imgList[index - 1].id
          }`
        );
        const nextPoint = this.computeYawAndPitch(currentImgData, nextData);
        const prevPoint = this.computeYawAndPitch(currentImgData, prevData);
        configData.push({
          id: "next-img",
          circle: 8,
          tooltip: {
            content: this.imgList[index + 1].targetName,
            position: 'center center',
            visible: true
          },
          svgStyle: {
            fill: "rgba(255,255,0,0.5)",
            stroke: "#fff",
            strokeWidth: "1px",
            
          },
          position: {
            yaw: nextPoint.yaw + "deg",
            pitch: nextPoint.pitch + "deg"
          },
          anchor: "center center",
          type: "next",
          index: index + 1
        });
        configData.push({
          id: "prve-img",
          circle: 8,
          tooltip: {
            content: this.imgList[index - 1].targetName,
            position: 'center center',
            visible: true
          },
          svgStyle: {
            fill: "rgba(255,255,0,0.5)",
            stroke: "#fff",
            strokeWidth: "1px",
          },
          position: {
            yaw: prevPoint.yaw + "deg",
            pitch: prevPoint.pitch + "deg"
          },
          anchor: "center center",
          type: "prve",
          index: index - 1
        });
      }
      return configData;
    },
    computeYawAndPitch(currentData, targetData) {
      function getYawAndPitch(
        currentLat,
        currentLng,
        currentAlt,
        targetLat,
        targetLng,
        targetAlt
      ) {
        const distance = getDistance(
          currentLat,
          currentLng,
          0.0,
          targetLat,
          targetLng,
          0.0
        );
        const heightOffset = currentAlt - targetAlt;

        const yaw =
          distance === 0.0
            ? 0.0
            : getFlyYaw(currentLat, currentLng, targetLat, targetLng);
        const pitch =
          heightOffset === 0.0
            ? 0.0
            : distance === 0.0
            ? 90.0
            : calculateRightTriangleAngles(distance, Math.abs(heightOffset));

        return { yaw: yaw, pitch: heightOffset > 0 ? -pitch : pitch };
      }

      function calculateRightTriangleAngles(a, b) {
        if (
          typeof a !== "number" ||
          typeof b !== "number" ||
          a <= 0 ||
          b <= 0
        ) {
          throw new Error("直角边长度必须是正数");
        }
        const angleA = Math.atan2(a, b) * (180 / Math.PI);
        const angleB = 90 - angleA;
        return angleB;
      }

      function getFlyYaw(lat1, lng1, lat2, lng2) {
        var yaw = 0.0;
        if (lng1 == lng2) {
          if (lat1 < lat2) {
            yaw = 0.0;
          } else {
            yaw = 180.0;
          }
        } else if (lat1 == lat2) {
          if (lng1 < lng2) {
            yaw = 90.0;
          } else {
            yaw = -90.0;
          }
        } else {
          const k = (lng2 - lng1) / (lat2 - lat1);
          yaw = (Math.atan(k) * 180) / Math.PI;
          if (yaw < 0) {
            if (lng1 < lng2) {
              yaw += 180;
            }
          } else {
            if (lng1 > lng2) {
              yaw -= 180;
            }
          }
        }
        return yaw;
      }

      function getDistance(lat1, lng1, alt1, lat2, lng2, alt2) {
        lat1 = lat1 || 0;
        lng1 = lng1 || 0;
        lat2 = lat2 || 0;
        lng2 = lng2 || 0;

        var rad1 = (lat1 * Math.PI) / 180.0;
        var rad2 = (lat2 * Math.PI) / 180.0;
        var a = rad1 - rad2;
        var b = (lng1 * Math.PI) / 180.0 - (lng2 * Math.PI) / 180.0;
        var r = 6378137;
        // 计算出来的是米数
        var distance =
          r *
          2 *
          Math.asin(
            Math.sqrt(
              Math.pow(Math.sin(a / 2), 2) +
                Math.cos(rad1) * Math.cos(rad2) * Math.pow(Math.sin(b / 2), 2)
            )
          );
        // 返回计算好的距离（m单位）

        return Math.sqrt(distance * distance + (alt1 - alt2) * (alt1 - alt2));
      }
      return getYawAndPitch(
        currentData.latitude,
        currentData.longitude,
        currentData.GPSAltitude,
        targetData.latitude,
        targetData.longitude,
        targetData.GPSAltitude
      );
    }
  }
};
</script>
<style lang='scss' scoped>
.pic-viewer-Dialog {
  ::v-deep .el-dialog {
    border: 2px solid rgb(82, 130, 184);
    .el-dialog__body {
      padding: 10px 20px;
      color: #606266;
      font-size: 14px;
      word-break: break-all;
    }
  }
  ::v-deep {
    .psv-container {
      background: #1f2937;
    }
    .psv-loader-container {
      background: rgba(0, 0, 0, 0.4);
      // display: none;
    }
    .psv-loader {
      background: transparent !important;
    }
    .psv-loader-canvas {
      path {
        stroke: #3b82f6;
      }
      circle {
        fill: rgba(0, 0, 0, 0.8);
      }
    }
  }
}
</style>